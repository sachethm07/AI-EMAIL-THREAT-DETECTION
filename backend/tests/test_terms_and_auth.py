import asyncio
import secrets
import pytest
from fastapi.testclient import TestClient

from app.bootstrap_admin import bootstrap_admin_user
from app.db import get_db
from app.main import app
from app.rate_limit import reset_rate_limits


@pytest.fixture(scope="module")
def client():
    reset_rate_limits()
    with TestClient(app) as c:
        yield c
    reset_rate_limits()


def test_terms_metadata_endpoint(client):
    r = client.get("/api/auth/terms")
    assert r.status_code == 200
    data = r.json()
    assert data["version"] == "2026-11-v1"
    assert "Draft" in data["status"]
    assert "Terms and Conditions" in data["title"]
    assert "Privacy Policy" in data["privacy_policy_status"]


def test_registration_requires_terms_acceptance(client):
    db = get_db()
    test_email = "terms_evaluator_test@sentinmail.org"
    asyncio.run(db.users.delete_one({"email": test_email}))

    # 1. Attempt registration without terms_accepted (default false)
    r1 = client.post("/api/auth/register", json={
        "name": "Terms Tester",
        "email": test_email,
        "password": "Password123!",
        "role": "analyst"
    })
    assert r1.status_code == 400
    assert "Terms and Conditions" in r1.json()["detail"]

    # 2. Attempt registration with explicit terms_accepted=False
    r2 = client.post("/api/auth/register", json={
        "name": "Terms Tester",
        "email": test_email,
        "password": "Password123!",
        "role": "analyst",
        "terms_accepted": False
    })
    assert r2.status_code == 400

    # 3. Successful registration with terms_accepted=True
    r3 = client.post("/api/auth/register", json={
        "name": "Terms Tester",
        "email": test_email,
        "password": "Password123!",
        "role": "analyst",
        "terms_accepted": True,
        "terms_version": "2026-11-v1"
    })
    assert r3.status_code == 201

    # Verify terms audit and database fields
    async def verify_db():
        u = await db.users.find_one({"email": test_email})
        assert u is not None
        assert u.get("terms_accepted") is True
        assert u.get("terms_version") == "2026-11-v1"
        assert u.get("terms_accepted_at") is not None
    asyncio.run(verify_db())


def test_registration_blank_terms_version_defaults_to_current(client):
    db = get_db()
    test_email = "terms_blank_version_test@sentinmail.org"
    asyncio.run(db.users.delete_one({"email": test_email}))

    r = client.post("/api/auth/register", json={
        "name": "Blank Version Tester",
        "email": test_email,
        "password": "Password123!",
        "role": "analyst",
        "terms_accepted": True,
        "terms_version": "   "
    })
    assert r.status_code == 201
    assert r.json()["email"] == test_email

    async def verify_db():
        u = await db.users.find_one({"email": test_email})
        assert u is not None
        assert u.get("terms_version") == "2026-11-v1"
        assert u.get("terms_accepted_at") is not None
    asyncio.run(verify_db())


def test_spa_routes_serve_index_html_and_api_404_preserved(client):
    for route in ["/", "/login", "/signup", "/terms", "/dashboard", "/cases/demo"]:
        r = client.get(route)
        assert r.status_code == 200
        assert "text/html" in r.headers.get("content-type", "")

    for admin_route in ["/admin", "/admin/dashboard"]:
        r_admin = client.get(admin_route)
        assert r_admin.status_code == 200
        assert "text/html" in r_admin.headers.get("content-type", "")
        assert r_admin.headers.get("x-robots-tag") == "noindex, nofollow"

    r_api = client.get("/api/does-not-exist-route")
    assert r_api.status_code == 404


def test_cases_listing_returns_200(client):
    r = client.get("/api/cases?skip=0&limit=20")
    assert r.status_code == 200
    body = r.json()
    assert "items" in body and "total" in body


def test_public_signup_cannot_assign_admin_role(client):
    r = client.post("/api/auth/register", json={
        "name": "Escalation Attacker",
        "email": "attacker_admin@sentinmail.org",
        "password": "StrongPassword123!",
        "role": "admin",
        "terms_accepted": True,
        "terms_version": "2026-11-v1",
    })
    assert r.status_code in (403, 422)


def test_admin_endpoints_reject_regular_users_and_allow_bootstrapped_admin(client):
    reset_rate_limits()
    db = get_db()
    analyst_email = "rbac_analyst_check@sentinmail.org"
    analyst_pw = "AnalystCheck123!"
    admin_email = "rbac_admin_check@sentinmail.org"
    admin_pw = secrets.token_urlsafe(18)

    asyncio.run(db.users.delete_one({"email": analyst_email}))
    reg = client.post("/api/auth/register", json={
        "name": "Regular Analyst",
        "email": analyst_email,
        "password": analyst_pw,
        "role": "analyst",
        "terms_accepted": True,
    })
    assert reg.status_code == 201

    login_analyst = client.post("/api/auth/login", json={"email": analyst_email, "password": analyst_pw})
    assert login_analyst.status_code == 200
    analyst_headers = {"Authorization": f"Bearer {login_analyst.json()['access_token']}"}

    # Regular user blocked from every admin endpoint
    assert client.get("/api/auth/users", headers=analyst_headers).status_code == 403
    assert client.get("/api/auth/audit", headers=analyst_headers).status_code == 403
    assert client.get("/api/auth/admin/overview", headers=analyst_headers).status_code == 403
    assert client.patch(
        f"/api/auth/users/{analyst_email}/role",
        json={"role": "admin"},
        headers=analyst_headers,
    ).status_code == 403
    assert client.patch(
        f"/api/auth/users/{analyst_email}/status",
        json={"disabled": True},
        headers=analyst_headers,
    ).status_code == 403
    assert client.post(
        "/api/iocs",
        json={"type": "domain", "value": "bad-test-domain.example", "severity": "high"},
        headers=analyst_headers,
    ).status_code == 403
    assert client.delete("/api/cases/nonexistent", headers=analyst_headers).status_code == 403
    assert client.post(
        "/api/system/integrations/smtp",
        json={"smtp_host": "smtp.example.com", "smtp_port": 587},
        headers=analyst_headers,
    ).status_code == 403

    # Bootstrap admin via server-side utility and authenticate
    asyncio.run(bootstrap_admin_user(db, admin_email, admin_pw, "RBAC Admin"))
    login_admin = client.post("/api/auth/login", json={"email": admin_email, "password": admin_pw})
    assert login_admin.status_code == 200
    assert login_admin.json()["role"] == "admin"
    admin_headers = {"Authorization": f"Bearer {login_admin.json()['access_token']}"}

    ov = client.get("/api/auth/admin/overview", headers=admin_headers)
    assert ov.status_code == 200
    assert ov.json()["total_users"] >= 2

    users_res = client.get("/api/auth/users", headers=admin_headers)
    assert users_res.status_code == 200
    assert all("password_hash" not in u for u in users_res.json())

    audit_res = client.get("/api/auth/audit", headers=admin_headers)
    assert audit_res.status_code == 200
    assert len(audit_res.json()["items"]) >= 1

    # Admin cannot remove own admin role
    self_demote = client.patch(
        f"/api/auth/users/{admin_email}/role",
        json={"role": "analyst"},
        headers=admin_headers,
    )
    assert self_demote.status_code == 400


def test_login_rate_limiting_locks_repeated_failures(client):
    reset_rate_limits()
    target = "ratelimit_probe@sentinmail.org"
    for _ in range(5):
        r = client.post("/api/auth/login", json={"email": target, "password": "WrongPassword!99"})
        assert r.status_code == 401
    blocked = client.post("/api/auth/login", json={"email": target, "password": "WrongPassword!99"})
    assert blocked.status_code == 429
    assert "retry-after" in blocked.headers
    reset_rate_limits()
