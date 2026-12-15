"""HTTP routes of the progress slice: GET /api/progress."""

from typing import Annotated

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.modules.identity.deps import current_user
from app.modules.identity.models import User
from app.modules.progress import service

router = APIRouter(prefix="/api/progress", tags=["progress"])


class Progress(BaseModel):
    # Streak fields are added in Story 3.4.
    total_xp: int


@router.get("")
def get_progress(
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> Progress:
    return Progress(total_xp=service.get_progress(db, user.id).total_xp)
