"""Database access for the study_sets slice. Every function takes `owner_id` (AD-10)."""

import uuid

from sqlalchemy import delete, func, select, update
from sqlalchemy.orm import Session

from app.modules.study_sets.models import Item, StudySet


def add_set(db: Session, study_set: StudySet) -> None:
    """Insert and flush, so the set exists before rows that point at it."""
    db.add(study_set)
    db.flush()


def add_items(db: Session, items: list[Item]) -> None:
    db.add_all(items)
    db.flush()


def get_set(db: Session, owner_id: uuid.UUID, set_id: uuid.UUID) -> StudySet | None:
    """The set only if it belongs to `owner_id`, so another student's set is None."""
    return db.scalar(select(StudySet).where(StudySet.id == set_id, StudySet.owner_id == owner_id))


def items_of(db: Session, owner_id: uuid.UUID, set_id: uuid.UUID) -> list[Item]:
    stmt = (
        select(Item)
        .join(StudySet, StudySet.id == Item.set_id)
        .where(Item.set_id == set_id, StudySet.owner_id == owner_id)
        .order_by(Item.position)
    )
    return list(db.scalars(stmt))


def list_ready(db: Session, owner_id: uuid.UUID) -> list[tuple[StudySet, int]]:
    """The student's `ready` sets with their item counts, newest first (FR-4, FR-28)."""
    counts = select(Item.set_id, func.count(Item.id).label("n")).group_by(Item.set_id).subquery()
    stmt = (
        select(StudySet, func.coalesce(counts.c.n, 0))
        .outerjoin(counts, counts.c.set_id == StudySet.id)
        .where(
            StudySet.owner_id == owner_id,
            StudySet.status == "ready",
            StudySet.cause.is_not(None),
        )
        .order_by(StudySet.created_at.desc(), StudySet.id)
    )
    return [(row[0], int(row[1])) for row in db.execute(stmt)]


def count_sets(db: Session, owner_id: uuid.UUID) -> int:
    """How many `ready` sets the student has (the seed asks this)."""
    return int(
        db.scalar(
            select(func.count())
            .select_from(StudySet)
            .where(StudySet.owner_id == owner_id, StudySet.status == "ready")
        )
        or 0
    )


def delete_set(db: Session, owner_id: uuid.UUID, set_id: uuid.UUID) -> bool:
    """Delete the student's own `ready` set; its items and note pages go with it (ON DELETE
    CASCADE). The status is part of the statement, so a set still in `making` is never removed
    from under the background job. False if no such set matched."""
    result = db.execute(
        delete(StudySet).where(
            StudySet.id == set_id, StudySet.owner_id == owner_id, StudySet.status == "ready"
        )
    )
    return result.rowcount == 1


def get_set_by_key(db: Session, owner_id: uuid.UUID, key: str) -> StudySet | None:
    """The student's set made with this idempotency key, if any (AD-5)."""
    return db.scalar(
        select(StudySet).where(StudySet.owner_id == owner_id, StudySet.idempotency_key == key)
    )


# The functions below are for the background job, which is given only a set id and
# acts for the system, not for a student. They are never called from a route.


def get_set_for_job(db: Session, set_id: uuid.UUID) -> StudySet | None:
    return db.scalar(select(StudySet).where(StudySet.id == set_id))


def making_set_ids(db: Session) -> list[uuid.UUID]:
    return list(db.scalars(select(StudySet.id).where(StudySet.status == "making")))


def mark_ready(
    db: Session,
    set_id: uuid.UUID,
    cause: str,
    model: str | None = None,
    prompt_version: str | None = None,
) -> bool:
    """`making` -> `ready` with its cause, model and prompt version. False if the set is gone
    or already finished."""
    result = db.execute(
        update(StudySet)
        .where(StudySet.id == set_id, StudySet.status == "making")
        .values(status="ready", cause=cause, model=model, prompt_version=prompt_version)
    )
    return result.rowcount == 1


def delete_set_for_job(db: Session, set_id: uuid.UUID) -> None:
    db.execute(delete(StudySet).where(StudySet.id == set_id))
