"""Completions of flashcard rounds (Story 3.1, FR-12, FR-14, AD-2, AD-12).

Practice calls study_sets and identity, never progress.
"""

import uuid
from dataclasses import dataclass

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core import clock
from app.core.errors import AppError, ErrorCode
from app.modules.practice import repo
from app.modules.practice.models import Completion
from app.modules.study_sets import service as study_sets


@dataclass(frozen=True)
class Result:
    kind: str
    correct: int
    total: int
    xp_earned: int
    first_today: bool


def _result(db: Session, completion: Completion) -> Result:
    """`first_today` is derived, so a repeat returns the same value as the first call (M3)."""
    first = not repo.has_earlier_today(
        db,
        completion.owner_id,
        completion.oslo_day,
        completion.completed_at,
        completion.attempt_id,
    )
    return Result(
        kind=completion.kind,
        correct=completion.correct,
        total=completion.total,
        xp_earned=completion.xp,
        first_today=first,
    )


def _stored(
    db: Session, owner_id: uuid.UUID, set_id: uuid.UUID, attempt_id: uuid.UUID
) -> Completion | None:
    """The student's own stored completion for this attempt, or None.

    Another student's row, or one stored for a different set, reads as not found (the id is
    never revealed). A row whose set was deleted (`set_id` NULL) still counts as a repeat, so
    a retry after the delete returns the stored result.
    """
    found = repo.get_by_attempt(db, attempt_id)
    if found is None:
        return None
    if found.owner_id != owner_id or (found.set_id is not None and found.set_id != set_id):
        raise AppError(ErrorCode.NOT_FOUND, 404)
    return found


def complete(
    db: Session, owner_id: uuid.UUID, set_id: uuid.UUID, attempt_id: uuid.UUID, kind: str
) -> Result:
    """Store one completion and return its result; a repeat returns the stored result."""
    if kind != "round":
        # Quiz handling arrives in Stories 3.2 and 3.3.
        raise AppError(ErrorCode.INVALID_INPUT, 422, field="kind")
    # A repeat is answered from the stored row before the set is looked at, so a retry still
    # works after the set was deleted.
    existing = _stored(db, owner_id, set_id, attempt_id)
    if existing is not None:
        return _result(db, existing)
    # Owner-scoped: someone else's or an unknown set is 404, a set in `making` is 409.
    view = study_sets.get_set(db, owner_id, set_id)
    completion = Completion(
        attempt_id=attempt_id,
        owner_id=owner_id,
        set_id=set_id,
        kind="round",
        correct=0,
        total=len(view.items),
        xp=0,
        completed_at=clock.now(),
        oslo_day=clock.oslo_today(),
    )
    try:
        repo.add_completion(db, completion)
        db.commit()
    except IntegrityError:
        # Either a second request with the same attempt id won the race (return its row), or
        # the set was deleted in between and the foreign key failed (not found).
        db.rollback()
        existing = _stored(db, owner_id, set_id, attempt_id)
        if existing is None:
            raise AppError(ErrorCode.NOT_FOUND, 404) from None
        return _result(db, existing)
    return _result(db, completion)
