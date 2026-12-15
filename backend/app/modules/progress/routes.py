"""HTTP routes of the progress slice: GET /api/progress."""

from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.modules.identity.deps import current_user
from app.modules.identity.models import User
from app.modules.progress import service

router = APIRouter(prefix="/api/progress", tags=["progress"])


class DayOut(BaseModel):
    day: date
    counted: bool


class Progress(BaseModel):
    total_xp: int
    streak: int
    today_counted: bool
    # The last seven Oslo days, oldest first, today last.
    last_7_days: list[DayOut]


@router.get("")
def get_progress(
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> Progress:
    progress = service.get_progress(db, user.id)
    return Progress(
        total_xp=progress.total_xp,
        streak=progress.streak,
        today_counted=progress.today_counted,
        last_7_days=[DayOut(day=d.day, counted=d.counted) for d in progress.last_7_days],
    )
