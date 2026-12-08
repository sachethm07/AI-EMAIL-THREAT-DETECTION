"""In-memory sliding-window rate limiting and failed-login lockout helpers."""
import time
from collections import defaultdict, deque
from threading import Lock
from fastapi import HTTPException, Request, status

_LOCK = Lock()
_IP_REQUESTS: dict[str, deque[float]] = defaultdict(deque)
_LOGIN_FAILURES: dict[str, deque[float]] = defaultdict(deque)
_LOCKOUTS: dict[str, float] = {}

IP_WINDOW_SECONDS = 60
IP_MAX_REQUESTS = 30
FAILURE_WINDOW_SECONDS = 300
MAX_FAILURES = 5
LOCKOUT_SECONDS = 300


def client_ip(request: Request | None) -> str:
    if request is None:
        return "unknown"
    forwarded = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
    if forwarded:
        return forwarded
    return request.client.host if request.client else "unknown"


def _prune(dq: deque[float], now: float, window: int) -> None:
    cutoff = now - window
    while dq and dq[0] < cutoff:
        dq.popleft()


def enforce_auth_rate_limit(request: Request | None, bucket: str, max_requests: int = IP_MAX_REQUESTS) -> None:
    """Enforce per-IP request throttling on authentication endpoints."""
    ip = client_ip(request)
    key = f"{bucket}:{ip}"
    now = time.monotonic()
    with _LOCK:
        dq = _IP_REQUESTS[key]
        _prune(dq, now, IP_WINDOW_SECONDS)
        if len(dq) >= max_requests:
            retry_after = max(1, int(IP_WINDOW_SECONDS - (now - dq[0])))
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many authentication requests. Please wait before trying again.",
                headers={"Retry-After": str(retry_after)},
            )
        dq.append(now)


def check_login_lockout(request: Request | None, email: str) -> None:
    """Reject login attempts temporarily after repeated failed passwords."""
    ip = client_ip(request)
    key = f"{ip}:{email.lower().strip()}"
    now = time.monotonic()
    with _LOCK:
        until = _LOCKOUTS.get(key)
        if until and until > now:
            retry_after = max(1, int(until - now))
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many failed login attempts. Try again in {retry_after} seconds.",
                headers={"Retry-After": str(retry_after)},
            )
        if until and until <= now:
            _LOCKOUTS.pop(key, None)


def record_login_failure(request: Request | None, email: str) -> None:
    ip = client_ip(request)
    key = f"{ip}:{email.lower().strip()}"
    now = time.monotonic()
    with _LOCK:
        dq = _LOGIN_FAILURES[key]
        _prune(dq, now, FAILURE_WINDOW_SECONDS)
        dq.append(now)
        if len(dq) >= MAX_FAILURES:
            _LOCKOUTS[key] = now + LOCKOUT_SECONDS
            dq.clear()


def clear_login_failures(request: Request | None, email: str) -> None:
    ip = client_ip(request)
    key = f"{ip}:{email.lower().strip()}"
    with _LOCK:
        _LOGIN_FAILURES.pop(key, None)
        _LOCKOUTS.pop(key, None)


def reset_rate_limits() -> None:
    """Reset in-memory counters (intended for isolated test cleanup)."""
    with _LOCK:
        _IP_REQUESTS.clear()
        _LOGIN_FAILURES.clear()
        _LOCKOUTS.clear()
