"""HTTP routes of the identity slice, under /api/auth."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.modules.identity import service

router = APIRouter(prefix="/api/auth", tags=["identity"])


class RegisterIn(BaseModel):
    # No length caps here: the service checks the FR-1 rules, so any too long
    # value gets its own code (username_invalid, password_too_long), and both
    # checks run before bcrypt sees the password.
    username: str
    password: str
    confirm_password: str


class Me(BaseModel):
    """The signed-in student (architecture: Shared API shapes)."""

    id: uuid.UUID
    username: str


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(body: RegisterIn, db: Annotated[Session, Depends(get_db)]) -> Me:
    user = service.register(db, body.username, body.password, body.confirm_password)
    return Me(id=user.id, username=user.username)
