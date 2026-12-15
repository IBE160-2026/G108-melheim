"""Database access for the notes slice."""

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.modules.notes.models import NotePage


def add_page(db: Session, set_id: uuid.UUID, page_no: int | None, text: str) -> None:
    db.add(NotePage(set_id=set_id, page_no=page_no, text=text))
    db.flush()


def pages_of(db: Session, set_id: uuid.UUID) -> list[NotePage]:
    """The pages of one set, in order. Callers have already checked who owns the set."""
    stmt = select(NotePage).where(NotePage.set_id == set_id).order_by(NotePage.page_no, NotePage.id)
    return list(db.scalars(stmt))
