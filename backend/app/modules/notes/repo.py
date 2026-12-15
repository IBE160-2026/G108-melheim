"""Database access for the notes slice."""

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.modules.notes.models import NotePage


def add_page(db: Session, set_id: uuid.UUID, page_no: int | None, text: str) -> None:
    db.add(NotePage(set_id=set_id, page_no=page_no, text=text))
    db.flush()


def pages_for_set(db: Session, set_id: uuid.UUID) -> list[NotePage]:
    """Pages in reading order (pasted text is the single page without a number)."""
    stmt = select(NotePage).where(NotePage.set_id == set_id)
    return list(db.scalars(stmt.order_by(NotePage.page_no.asc().nulls_first())))
