"""Database access for the study_sets slice. Every function takes `owner_id` (AD-10)."""

import uuid

from sqlalchemy import delete, select, update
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


def mark_ready(db: Session, set_id: uuid.UUID, cause: str) -> bool:
    """`making` -> `ready` with its cause. False if the set is gone or already finished."""
    result = db.execute(
        update(StudySet)
        .where(StudySet.id == set_id, StudySet.status == "making")
        .values(status="ready", cause=cause)
    )
    return result.rowcount == 1


def delete_set_for_job(db: Session, set_id: uuid.UUID) -> None:
    db.execute(delete(StudySet).where(StudySet.id == set_id))
