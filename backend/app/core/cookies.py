"""The session cookie (AD-11), in core because the error handler must clear it
on every 401 ("any 401 also clears the cookie")."""

from datetime import timedelta

from starlette.responses import Response

SESSION_COOKIE = "session"
SESSION_LIFETIME = timedelta(days=30)
SESSION_MAX_AGE_SECONDS = int(SESSION_LIFETIME.total_seconds())

# No `Secure` flag: the site runs on plain http on localhost and the LAN (AD-1).
_ATTRIBUTES = {"path": "/", "httponly": True, "samesite": "lax"}


def set_session_cookie(response: Response, token: str) -> None:
    response.set_cookie(SESSION_COOKIE, token, max_age=SESSION_MAX_AGE_SECONDS, **_ATTRIBUTES)


def clear_session_cookie(response: Response) -> None:
    response.delete_cookie(SESSION_COOKIE, **_ATTRIBUTES)
