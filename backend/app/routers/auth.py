from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pymongo.errors import DuplicateKeyError

from ..db import db_dep
from ..rate_limit import (
    check_login_lockout,
    clear_login_failures,
    enforce_auth_rate_limit,
    record_login_failure,
)
from ..schemas import Login, Register, RoleUpdate, TermsMetadata, TokenOut, UserStatusUpdate
from ..security import create_token, current_user, hash_password, require_role, verify_password
from ..services.audit import audit

router = APIRouter(prefix="/api/auth", tags=["auth"])

CURRENT_TERMS_VERSION = "2026-11-v1"


@router.get("/terms", response_model=TermsMetadata)
async def get_terms_metadata():
    """Return active Terms and Conditions metadata and status."""
    return TermsMetadata(
        version=CURRENT_TERMS_VERSION,
        effective_date="2026-11-12",
        title="SentinMail Platform Terms and Conditions",
        status="Draft - Requires Legal Review",
        privacy_policy_status="Separate Privacy Policy required prior to public launch",
    )


@router.post("/register", status_code=201)
async def register(body: Register, request: Request, db=Depends(db_dep)):
    enforce_auth_rate_limit(request, "register", max_requests=20)
    if not body.terms_accepted:
        raise HTTPException(400, "You must review and agree to the Terms and Conditions to create an account.")
    if body.role not in ("viewer", "analyst"):
        raise HTTPException(403, "Public registration cannot assign privileged roles.")
    role = body.role
    accepted_version = (body.terms_version or "").strip() or CURRENT_TERMS_VERSION
    accepted_time = datetime.now(timezone.utc)
    doc = {
        "_id": uuid4().hex,
        "email": body.email.lower(),
        "name": body.name,
        "role": role,
        "password_hash": hash_password(body.password),
        "terms_accepted": True,
        "terms_version": accepted_version,
        "terms_accepted_at": accepted_time,
        "created_at": accepted_time,
    }
    try:
        await db.users.insert_one(doc)
    except DuplicateKeyError:
        raise HTTPException(409, "An account with this email already exists.")
    await audit(db, doc["email"], "register", doc["_id"], {"terms_version": accepted_version})
    return {"email": doc["email"], "name": doc["name"], "role": doc["role"]}


@router.post("/login", response_model=TokenOut)
async def login(body: Login, request: Request, db=Depends(db_dep)):
    enforce_auth_rate_limit(request, "login", max_requests=30)
    email = body.email.lower().strip()
    check_login_lockout(request, email)

    user = await db.users.find_one({"email": email})
    ok = bool(user) and not user.get("disabled") and verify_password(body.password, user["password_hash"])
    await audit(db, email, "login_ok" if ok else "login_failed")
    if not ok:
        record_login_failure(request, email)
        raise HTTPException(401, "Email or password is incorrect.")
    clear_login_failures(request, email)
    return TokenOut(access_token=create_token(user["email"], user["role"]), role=user["role"])


@router.get("/me")
async def me(user=Depends(current_user)):
    return {"email": user["email"], "name": user["name"], "role": user["role"]}


@router.get("/users")
async def users(_=Depends(require_role("admin")), db=Depends(db_dep)):
    return [
        {
            "email": u["email"],
            "name": u["name"],
            "role": u["role"],
            "disabled": u.get("disabled", False),
            "terms_version": u.get("terms_version"),
            "created_at": u.get("created_at"),
        }
        async for u in db.users.find({}, {"password_hash": 0})
    ]


@router.patch("/users/{email}/role")
async def set_role(email: str, body: RoleUpdate, admin=Depends(require_role("admin")), db=Depends(db_dep)):
    target = email.lower()
    if target == admin["email"].lower() and body.role != "admin":
        raise HTTPException(400, "Administrators cannot remove their own admin role.")
    res = await db.users.update_one({"email": target}, {"$set": {"role": body.role}})
    if not res.matched_count:
        raise HTTPException(404, "No user with that email.")
    await audit(db, admin["email"], "set_role", target, {"role": body.role})
    return {"email": target, "role": body.role}


@router.patch("/users/{email}/status")
async def set_user_status(email: str, body: UserStatusUpdate, admin=Depends(require_role("admin")), db=Depends(db_dep)):
    target = email.lower()
    if target == admin["email"].lower() and body.disabled:
        raise HTTPException(400, "Administrators cannot disable their own account.")
    res = await db.users.update_one({"email": target}, {"$set": {"disabled": body.disabled}})
    if not res.matched_count:
        raise HTTPException(404, "No user with that email.")
    await audit(db, admin["email"], "set_user_status", target, {"disabled": body.disabled})
    return {"email": target, "disabled": body.disabled}


@router.get("/audit")
async def audit_logs(limit: int = Query(50, ge=1, le=200), _=Depends(require_role("admin")), db=Depends(db_dep)):
    items = [
        {
            "id": d.get("_id"),
            "ts": d.get("ts"),
            "actor": d.get("actor"),
            "action": d.get("action"),
            "target": d.get("target"),
            "meta": d.get("meta") or {},
        }
        async for d in db.audit.find({}).sort("ts", -1).limit(limit)
    ]
    return {"items": items}


@router.get("/admin/overview")
async def admin_overview(admin=Depends(require_role("admin")), db=Depends(db_dep)):
    total_users = await db.users.count_documents({})
    admin_users = await db.users.count_documents({"role": "admin"})
    total_cases = await db.cases.count_documents({})
    total_iocs = await db.iocs.count_documents({})
    unread_alerts = await db.alerts.count_documents({"read": False})
    return {
        "admin_email": admin["email"],
        "total_users": total_users,
        "admin_users": admin_users,
        "total_cases": total_cases,
        "total_iocs": total_iocs,
        "unread_alerts": unread_alerts,
    }
