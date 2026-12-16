"""Tables owned by the study_sets slice (AD-3). Created only by Alembic."""

import uuid
from datetime import datetime

from sqlalchemy import CheckConstraint, ForeignKey, String, Text, UniqueConstraint, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base, UtcDateTime


class StudySet(Base):
    __tablename__ = "study_sets"
    __table_args__ = (
        CheckConstraint("lang IN ('nb', 'nn', 'en')", name="ck_study_sets_lang"),
        CheckConstraint(
            "cause IN ('ai', 'no_key', 'ai_refused', 'timeout', 'no_usable_items', 'sample')",
            name="ck_study_sets_cause",
        ),
        CheckConstraint("status IN ('making', 'ready')", name="ck_study_sets_status"),
        # Several NULL keys are allowed on both databases, so a missing header means no dedup.
        UniqueConstraint("owner_id", "idempotency_key", name="uq_study_sets_owner_key"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    owner_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    name: Mapped[str] = mapped_column(String(80))
    lang: Mapped[str] = mapped_column(String(2))
    # The closed AD-9 enum; set once by generation (no `item_count` column: items are counted).
    # NULL while the set is `making`.
    cause: Mapped[str | None] = mapped_column(String(20), default=None)
    # `making` until the background job has saved the items, then `ready` (AD-5).
    status: Mapped[str] = mapped_column(String(10), default="ready")
    idempotency_key: Mapped[str | None] = mapped_column(String(100), default=None)
    seed: Mapped[str] = mapped_column(String(64))
    # What made the items (Story 4.1): the AI model (NULL in test mode) and the prompt
    # version. NULL while `making` and on sets made before Story 4.1.
    model: Mapped[str | None] = mapped_column(String(100), default=None)
    prompt_version: Mapped[str | None] = mapped_column(String(30), default=None)
    created_at: Mapped[datetime] = mapped_column(UtcDateTime)


class Item(Base):
    __tablename__ = "items"
    __table_args__ = (
        UniqueConstraint("set_id", "position", name="uq_items_set_position"),
        CheckConstraint("correct_index IN (0, 1, 2)", name="ck_items_correct_index"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    set_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("study_sets.id", ondelete="CASCADE"), index=True
    )
    position: Mapped[int]
    question: Mapped[str] = mapped_column(Text)
    option_0: Mapped[str] = mapped_column(Text)
    option_1: Mapped[str] = mapped_column(Text)
    option_2: Mapped[str] = mapped_column(Text)
    correct_index: Mapped[int]
    quote: Mapped[str] = mapped_column(Text)
    page_no: Mapped[int | None] = mapped_column(default=None)
