"""Completions (Story 3.1). Owner: practice (AD-3).

One row per finished flashcard round or quiz. XP, counting days and streak are
derived from these rows, never stored as counters (AD-12). Deleting a study set
keeps its completions (`set_id` becomes NULL), so the day still counts (FR-29).

Revision ID: 0006
Revises: 0005
Create Date: 2026-12-15
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0006"
down_revision: str | None = "0005"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "completions",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("attempt_id", sa.Uuid(), nullable=False),
        sa.Column(
            "owner_id",
            sa.Uuid(),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "set_id",
            sa.Uuid(),
            sa.ForeignKey("study_sets.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("kind", sa.String(length=5), nullable=False),
        sa.Column("correct", sa.Integer(), nullable=False),
        sa.Column("total", sa.Integer(), nullable=False),
        sa.Column("xp", sa.Integer(), nullable=False),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("oslo_day", sa.Date(), nullable=False),
        sa.CheckConstraint("kind IN ('quiz', 'round')", name="ck_completions_kind"),
        sa.UniqueConstraint("attempt_id", name="uq_completions_attempt_id"),
    )
    op.create_index("ix_completions_owner_id", "completions", ["owner_id"])
    op.create_index("ix_completions_set_id", "completions", ["set_id"])
    op.create_index("ix_completions_owner_day", "completions", ["owner_id", "oslo_day"])


def downgrade() -> None:
    op.drop_index("ix_completions_owner_day", table_name="completions")
    op.drop_index("ix_completions_set_id", table_name="completions")
    op.drop_index("ix_completions_owner_id", table_name="completions")
    op.drop_table("completions")
