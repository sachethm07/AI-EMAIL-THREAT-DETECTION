"""One-time server-side administrator account bootstrap utility.

Usage:
    python -m app.bootstrap_admin --email security-admin@example.org
Or non-interactively via environment variables:
    ADMIN_EMAIL=... ADMIN_PASSWORD=... python -m app.bootstrap_admin
"""
import argparse
import asyncio
import getpass
import os
from datetime import datetime, timezone
from uuid import uuid4

from .db import get_db, init_indexes
from .security import hash_password
from .services.audit import audit

MIN_ADMIN_PASSWORD_LEN = 12


async def bootstrap_admin_user(db, email: str, password: str, name: str = "Platform Administrator") -> str:
    clean_email = email.strip().lower()
    if not clean_email or "@" not in clean_email:
        raise ValueError("A valid administrator email address is required.")
    if len(password or "") < MIN_ADMIN_PASSWORD_LEN:
        raise ValueError(f"Administrator password must be at least {MIN_ADMIN_PASSWORD_LEN} characters long.")

    now = datetime.now(timezone.utc)
    existing = await db.users.find_one({"email": clean_email})
    if existing:
        await db.users.update_one(
            {"email": clean_email},
            {
                "$set": {
                    "role": "admin",
                    "name": name or existing.get("name") or "Platform Administrator",
                    "password_hash": hash_password(password),
                    "disabled": False,
                }
            },
        )
        await audit(db, "system", "bootstrap_admin_updated", clean_email)
        return "updated"

    await db.users.insert_one(
        {
            "_id": uuid4().hex,
            "email": clean_email,
            "name": name or "Platform Administrator",
            "role": "admin",
            "password_hash": hash_password(password),
            "terms_accepted": True,
            "terms_version": "2026-11-v1",
            "terms_accepted_at": now,
            "created_at": now,
        }
    )
    await audit(db, "system", "bootstrap_admin_created", clean_email)
    return "created"


async def _run_cli(args) -> None:
    email = (args.email or os.getenv("ADMIN_EMAIL", "")).strip()
    if not email:
        email = input("Administrator email: ").strip()

    password = args.password or os.getenv("ADMIN_PASSWORD", "")
    if not password:
        first = getpass.getpass("Administrator password (min 12 chars): ")
        second = getpass.getpass("Confirm administrator password: ")
        if first != second:
            raise SystemExit("Error: passwords did not match.")
        password = first

    db = get_db()
    await init_indexes(db)
    outcome = await bootstrap_admin_user(db, email, password, args.name)
    print(f"Administrator account {outcome} for {email.lower()}.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Bootstrap a SentinMail administrator account securely.")
    parser.add_argument("--email", help="Administrator email (or read from ADMIN_EMAIL env var)")
    parser.add_argument("--name", default="Platform Administrator", help="Display name for administrator")
    parser.add_argument("--password", help="Password (prefer interactive prompt or ADMIN_PASSWORD env var)")
    asyncio.run(_run_cli(parser.parse_args()))


if __name__ == "__main__":
    main()
