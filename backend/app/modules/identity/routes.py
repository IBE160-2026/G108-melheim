"""HTTP routes of the identity slice: /api/auth/* and /api/me."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Response, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.cookies import clear_session_cookie, set_session_cookie
from app.core.db import get_db
from app.modules.identity import service
from app.modules.identity.deps import current_user, session_token
from app.modules.identity.models import User

router = APIRouter(prefix="/api/auth", tags=["identity"])
me_router = APIRouter(prefix="/api", tags=["identity"])


class RegisterIn(BaseModel):
    # No length caps here: the service checks the FR-1 rules, so any too long
    # value gets its own code (username_invalid, password_too_long), and both
    # checks run before bcrypt sees the password.
    username: str
    password: str
    confirm_password: str


class LoginIn(BaseModel):
    username: str
    password: str


class Me(BaseModel):
    """The signed-in student (architecture: Shared API shapes)."""

    id: uuid.UUID
    username: str


def _me(user: User) -> Me:
    return Me(id=user.id, username=user.username)


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(body: RegisterIn, response: Response, db: Annotated[Session, Depends(get_db)]) -> Me:
    user = service.register(db, body.username, body.password, body.confirm_password)
    # FR-1: the new student is logged in at once.
    set_session_cookie(response, service.start_session(db, user))
    return _me(user)


@router.post("/login")
def login(body: LoginIn, response: Response, db: Annotated[Session, Depends(get_db)]) -> Me:
    user, token = service.log_in(db, body.username, body.password)
    set_session_cookie(response, token)
    return _me(user)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    db: Annotated[Session, Depends(get_db)],
    token: Annotated[str | None, Depends(session_token)],
) -> Response:
    service.log_out(db, token)
    response = Response(status_code=status.HTTP_204_NO_CONTENT)
    clear_session_cookie(response)
    return response


@me_router.get("/me")
def me(user: Annotated[User, Depends(current_user)]) -> Me:
    return _me(user)
