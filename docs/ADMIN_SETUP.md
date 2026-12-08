# SentinMail Administrator Setup & Security Configuration

## 1. Environment Variables (`backend/.env`)

Create `backend/.env` from `backend/.env.example` (never commit `backend/.env` to source control):

- `APP_ENV`: Set to `production` in deployed environments (`development` locally).
- `JWT_SECRET`: Required in production (at least 32 random characters). In development, SentinMail generates an ephemeral per-process secret in memory if omitted.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: Optional one-time initial administrator bootstrap checked at startup when no `admin` user exists in the database (minimum 12 characters). Remove plaintext password values from `.env` after initial provisioning if preferred.
- `DEMO_ANALYST_EMAIL` / `DEMO_ANALYST_PASSWORD`: Optional local evaluation analyst account seed (never seeded by default).

## 2. Bootstrapping the First Admin Account

### Option A: One-Time Interactive CLI (Recommended)
Run from `backend/`:

```bash
.\.venv\Scripts\python.exe -m app.bootstrap_admin --email secadmin@example.org
```

The command prompts securely for a password (`>= 12` characters) via `getpass`, hashes it with Bcrypt, creates or promotes the administrator account in the configured database (MongoDB or `.sentinmail.db`), and records an audit event without logging credentials.

### Option B: Environment Variables on First Startup
Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` before starting the backend. When no account with `role="admin"` exists, startup creates the initial administrator account automatically.

## 3. Accessing the Admin Console

- Navigate directly to `/admin` (unlinked in public navigation, regular login, sign-up, and footer; served with `noindex, nofollow`).
- Successful administrator authentication redirects to `/admin/dashboard`.
- Signed-in `viewer` or `analyst` accounts visiting `/admin` or `/admin/dashboard` receive an HTTP 403 unauthorized view and are blocked from all admin API endpoints (`/api/auth/users`, `/api/auth/users/{email}/role`, `/api/auth/users/{email}/status`, `/api/auth/audit`, `/api/auth/admin/overview`, `POST/DELETE /api/iocs`, `DELETE /api/cases/{id}`, `POST /api/system/integrations/*`).

## 4. Login Protection & Rate Limiting

- `POST /api/auth/login` enforces per-IP throttling (`30 req / 60s`) and temporary per-account/IP lockouts (`5` failed attempts within `5` minutes locks login for `5` minutes with `HTTP 429` and `Retry-After`).
- `POST /api/auth/register` enforces `20 req / 60s` per IP and rejects any role other than `viewer` or `analyst`.
