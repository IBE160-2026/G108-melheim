"""Tables owned by the notes slice (AD-3, AD-4). Created only by Alembic."""

import uuid

from sqlalchemy import ForeignKey, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base


class NotePage(Base):
    """One page of a student's notes. Pasted text is one page with `page_no` null."""

    __tablename__ = "note_pages"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    set_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("study_sets.id", ondelete="CASCADE"), index=True
    )
    page_no: Mapped[int | None] = mapped_column(default=None)
    text: Mapped[str] = mapped_column(Text)
