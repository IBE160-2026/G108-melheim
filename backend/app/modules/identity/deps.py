"""`current_user`: the only way a route gets the logged-in student (AD-11).

Use it in any slice's routes:

    def handler(user: Annotated[User, Depends(current_user)]) -> ...
"""

from typing import Annotated

from fastapi import Cookie, Depends
from sqlalchemy.orm import Session

from app.core.cookies import SESSION_COOKIE
from app.core.db import get_db
from app.core.errors import AppError, ErrorCode
from app.modules.identity import service
from app.modules.identity.models import User


def session_token(
    token: Annotated[str | None, Cookie(alias=SESSION_COOKIE, include_in_schema=False)] = None,
) -> str | None:
    """The raw token from the `session` cookie, if the browser sent one."""
    return token


def current_user(
    db: Annotated[Session, Depends(get_db)],
    token: Annotated[str | None, Depends(session_token)],
) -> User:
    """The logged-in student; a missing, unknown or expired session gives 401
    `not_authenticated` (and the error handler clears the cookie)."""
    user = service.user_for_token(db, token)
    if user is None:
        raise AppError(ErrorCode.NOT_AUTHENTICATED, 401)
    return user
