"""Completions of flashcard rounds and quizzes (Stories 3.1 and 3.3, AD-2, AD-12).

Practice calls study_sets and identity, never progress.
"""

import uuid
from dataclasses import dataclass
from datetime import date

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core import clock
from app.core.errors import AppError, ErrorCode
from app.modules.identity.models import User
from app.modules.practice import repo
from app.modules.practice.models import Completion
from app.modules.study_sets import service as study_sets
from app.modules.study_sets.models import Item

XP_PER_CORRECT = 10
# Per set per Oslo day only this many quiz completions earn XP (FR-24 cap, decided in Story 3.3).
XP_COMPLETIONS_PER_SET_DAY = 3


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


def total_xp(db: Session, owner_id: uuid.UUID) -> int:
    """The student's XP: the sum over their completions, never a stored counter (FR-25)."""
    return repo.sum_xp(db, owner_id)


def counting_days(db: Session, owner_id: uuid.UUID) -> set[date]:
    """The student's counting days (FR-26), read from the completions, never stored."""
    return repo.counting_days(db, owner_id)


def _score(items: list[Item], answers: list[tuple[str, int]] | None) -> int:
    """Number of right answers. Anything but exactly one answer per item, with a pick of 0-2,
    is `answers_mismatch`."""
    if answers is None:
        raise AppError(ErrorCode.ANSWERS_MISMATCH, 400)
    picks: dict[str, int] = {}
    for item_id, picked in answers:
        if item_id in picks or not 0 <= picked <= 2:
            raise AppError(ErrorCode.ANSWERS_MISMATCH, 400)
        picks[item_id] = picked
    if set(picks) != {str(item.id) for item in items}:
        raise AppError(ErrorCode.ANSWERS_MISMATCH, 400)
    return sum(1 for item in items if picks[str(item.id)] == item.correct_index)


def complete(
    db: Session,
    owner_id: uuid.UUID,
    set_id: uuid.UUID,
    attempt_id: uuid.UUID,
    kind: str,
    answers: list[tuple[str, int]] | None = None,
) -> Result:
    """Store one completion and return its result; a repeat returns the stored result.

    Order: stored attempt first, then the set (owner-scoped, ready), then the answers.
    Score and XP come only from the stored items (NFR-7).
    """
    existing = _stored(db, owner_id, set_id, attempt_id)
    if existing is not None:
        if existing.kind != kind:
            # The same attempt id cannot be reused for the other kind.
            raise AppError(ErrorCode.INVALID_INPUT, 422, field="kind")
        return _result(db, existing)
    view = study_sets.get_set(db, owner_id, set_id)
    correct = _score(view.items, answers) if kind == "quiz" else 0
    now = clock.now()  # one read, so completed_at and oslo_day never straddle midnight
    completion = Completion(
        attempt_id=attempt_id,
        owner_id=owner_id,
        set_id=set_id,
        kind=kind,
        correct=correct,
        total=len(view.items),
        xp=0,
        completed_at=now,
        oslo_day=now.astimezone(clock.OSLO).date(),
    )
    if kind == "quiz":
        # Serialise this student's quiz completions, so two parallel requests cannot both
        # slip under the cap. The lock is released by the commit below.
        db.execute(select(User.id).where(User.id == owner_id).with_for_update())
        earlier = repo.count_earlier_quiz_completions(
            db, owner_id, set_id, completion.oslo_day, completion.completed_at, attempt_id
        )
        completion.xp = XP_PER_CORRECT * correct if earlier < XP_COMPLETIONS_PER_SET_DAY else 0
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
