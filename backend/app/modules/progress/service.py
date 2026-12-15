"""Progress numbers, derived from the completions of the practice slice (AD-12).

Nothing here is stored: XP, counting days and the streak are computed on every call. A
completion keeps the Europe/Oslo day it was made on (`oslo_day`), so the rules below are
plain date arithmetic and summer-time days need no special case.
"""

import uuid
from dataclasses import dataclass
from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.core import clock
from app.modules.practice import service as practice

STRIP_DAYS = 7


@dataclass(frozen=True)
class Day:
    day: date
    counted: bool


@dataclass(frozen=True)
class Progress:
    total_xp: int
    streak: int
    today_counted: bool
    last_7_days: list[Day]


def streak_of(days: set[date], today: date) -> int:
    """FR-27: the number of counting days in a row, ending today if today counts and
    otherwise ending yesterday; 0 if neither counts."""
    day = today if today in days else today - timedelta(days=1)
    length = 0
    while day in days:
        length += 1
        day -= timedelta(days=1)
    return length


def get_progress(db: Session, owner_id: uuid.UUID) -> Progress:
    days = practice.counting_days(db, owner_id)
    today = clock.oslo_today()
    strip = [today - timedelta(days=back) for back in range(STRIP_DAYS - 1, -1, -1)]
    return Progress(
        total_xp=practice.total_xp(db, owner_id),
        streak=streak_of(days, today),
        today_counted=today in days,
        last_7_days=[Day(day=d, counted=d in days) for d in strip],
    )
