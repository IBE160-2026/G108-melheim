"""Tables owned by the practice slice (AD-3). Created only by Alembic."""

import uuid
from datetime import date, datetime

from sqlalchemy import CheckConstraint, Date, ForeignKey, Index, String, UniqueConstraint, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base, UtcDateTime


class Completion(Base):
    """A finished round or quiz. Counting days, XP and streak are derived from these (AD-12)."""

    __tablename__ = "completions"
    __table_args__ = (
        CheckConstraint("kind IN ('quiz', 'round')", name="ck_completions_kind"),
        UniqueConstraint("attempt_id", name="uq_completions_attempt_id"),
        Index("ix_completions_owner_day", "owner_id", "oslo_day"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    # Made by the frontend at round start, so a repeated POST finds the stored row.
    attempt_id: Mapped[uuid.UUID] = mapped_column(Uuid)
    owner_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    # Kept (as NULL) when the set is deleted, so the day still counts (FR-29).
    set_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("study_sets.id", ondelete="SET NULL"), index=True, default=None
    )
    kind: Mapped[str] = mapped_column(String(5))
    correct: Mapped[int]
    total: Mapped[int]
    xp: Mapped[int]
    completed_at: Mapped[datetime] = mapped_column(UtcDateTime)
    oslo_day: Mapped[date] = mapped_column(Date)
