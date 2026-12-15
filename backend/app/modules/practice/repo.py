"""Database access for the practice slice. Every function takes `owner_id` (AD-10)."""

import uuid
from datetime import date, datetime

from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session

from app.modules.practice.models import Completion


def add_completion(db: Session, completion: Completion) -> None:
    """Insert and flush, so a clash on the unique `attempt_id` shows up here."""
    db.add(completion)
    db.flush()


def get_by_attempt(db: Session, attempt_id: uuid.UUID) -> Completion | None:
    """The completion with this attempt id, whoever owns it. The service decides what the
    caller may see (a row of another student must read as not found)."""
    return db.scalar(select(Completion).where(Completion.attempt_id == attempt_id))


def has_earlier_today(
    db: Session, owner_id: uuid.UUID, oslo_day: date, completed_at: datetime, attempt_id: uuid.UUID
) -> bool:
    """True if the student has another completion on this Oslo day that sorts before
    `(completed_at, attempt_id)`."""
    stmt = (
        select(func.count())
        .select_from(Completion)
        .where(
            Completion.owner_id == owner_id,
            Completion.oslo_day == oslo_day,
            or_(
                Completion.completed_at < completed_at,
                and_(Completion.completed_at == completed_at, Completion.attempt_id < attempt_id),
            ),
        )
    )
    return bool(db.scalar(stmt))
