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


def count_earlier_quiz_completions(
    db: Session,
    owner_id: uuid.UUID,
    set_id: uuid.UUID | None,
    oslo_day: date,
    completed_at: datetime,
    attempt_id: uuid.UUID,
) -> int:
    """Quiz completions of the same set, student and Oslo day that sort before
    `(completed_at, attempt_id)`. A completion whose set was deleted (`set_id` NULL) has no
    set to share, so it counts none."""
    if set_id is None:
        return 0
    stmt = (
        select(func.count())
        .select_from(Completion)
        .where(
            Completion.owner_id == owner_id,
            Completion.set_id == set_id,
            Completion.kind == "quiz",
            Completion.oslo_day == oslo_day,
            or_(
                Completion.completed_at < completed_at,
                and_(Completion.completed_at == completed_at, Completion.attempt_id < attempt_id),
            ),
        )
    )
    return int(db.scalar(stmt) or 0)


def sum_xp(db: Session, owner_id: uuid.UUID) -> int:
    """Total XP of the student over all their completions (FR-25), also those of deleted sets."""
    stmt = select(func.coalesce(func.sum(Completion.xp), 0)).where(Completion.owner_id == owner_id)
    return int(db.scalar(stmt) or 0)


def counting_days(db: Session, owner_id: uuid.UUID, since: date | None = None) -> set[date]:
    """The Oslo days on which the student completed at least one quiz or round (FR-26),
    also those whose set was deleted. `since` limits the answer to that day and later."""
    stmt = select(Completion.oslo_day).where(Completion.owner_id == owner_id).distinct()
    if since is not None:
        stmt = stmt.where(Completion.oslo_day >= since)
    return set(db.scalars(stmt))
