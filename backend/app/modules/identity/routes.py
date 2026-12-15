"""HTTP routes of the identity slice, under /api/auth."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.modules.identity import service

router = APIRouter(prefix="/api/auth", tags=["identity"])

# A generous cap on raw input size. The real rules (FR-1) are checked in the
# service, so a long username still gets `username_invalid`.
_MAX_RAW = 1000


class RegisterIn(BaseModel):
    username: str = Field(max_length=_MAX_RAW)
    password: str = Field(max_length=_MAX_RAW)
    confirm_password: str = Field(max_length=_MAX_RAW)


class Me(BaseModel):
    """The signed-in student (architecture: Shared API shapes)."""

    id: uuid.UUID
    username: str


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(body: RegisterIn, db: Annotated[Session, Depends(get_db)]) -> Me:
    user = service.register(db, body.username, body.password, body.confirm_password)
    return Me(id=user.id, username=user.username)
