"""Database access for the notes slice."""

import uuid

from sqlalchemy.orm import Session

from app.modules.notes.models import NotePage


def add_page(db: Session, set_id: uuid.UUID, page_no: int | None, text: str) -> None:
    db.add(NotePage(set_id=set_id, page_no=page_no, text=text))
    db.flush()
