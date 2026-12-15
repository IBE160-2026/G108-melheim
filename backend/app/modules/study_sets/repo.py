"""Database access for the study_sets slice. Every function takes `owner_id` (AD-10)."""

import uuid

from sqlalchemy import func, select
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


def count_items(db: Session, owner_id: uuid.UUID, set_id: uuid.UUID) -> int:
    stmt = (
        select(func.count(Item.id))
        .join(StudySet, StudySet.id == Item.set_id)
        .where(Item.set_id == set_id, StudySet.owner_id == owner_id)
    )
    return db.scalar(stmt) or 0
