"""Study sets, note pages and items (Story 2.1).

Owners: study_sets (`study_sets`, `items`) and notes (`note_pages`), AD-3.

Revision ID: 0004
Revises: 0003
Create Date: 2026-12-15
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0004"
down_revision: str | None = "0003"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "study_sets",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "owner_id",
            sa.Uuid(),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("name", sa.String(length=80), nullable=False),
        sa.Column("lang", sa.String(length=2), nullable=False),
        sa.Column("cause", sa.String(length=20), nullable=False),
        sa.Column("seed", sa.String(length=64), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("lang IN ('nb', 'nn', 'en')", name="ck_study_sets_lang"),
        sa.CheckConstraint(
            "cause IN ('ai', 'no_key', 'ai_refused', 'timeout', 'no_usable_items', 'sample')",
            name="ck_study_sets_cause",
        ),
    )
    op.create_index("ix_study_sets_owner_id", "study_sets", ["owner_id"])

    op.create_table(
        "note_pages",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "set_id",
            sa.Uuid(),
            sa.ForeignKey("study_sets.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("page_no", sa.Integer(), nullable=True),
        sa.Column("text", sa.Text(), nullable=False),
    )
    op.create_index("ix_note_pages_set_id", "note_pages", ["set_id"])

    op.create_table(
        "items",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "set_id",
            sa.Uuid(),
            sa.ForeignKey("study_sets.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("position", sa.Integer(), nullable=False),
        sa.Column("question", sa.Text(), nullable=False),
        sa.Column("option_0", sa.Text(), nullable=False),
        sa.Column("option_1", sa.Text(), nullable=False),
        sa.Column("option_2", sa.Text(), nullable=False),
        sa.Column("correct_index", sa.Integer(), nullable=False),
        sa.Column("quote", sa.Text(), nullable=False),
        sa.Column("page_no", sa.Integer(), nullable=True),
        sa.UniqueConstraint("set_id", "position", name="uq_items_set_position"),
        sa.CheckConstraint("correct_index IN (0, 1, 2)", name="ck_items_correct_index"),
    )
    op.create_index("ix_items_set_id", "items", ["set_id"])


def downgrade() -> None:
    op.drop_index("ix_items_set_id", table_name="items")
    op.drop_table("items")
    op.drop_index("ix_note_pages_set_id", table_name="note_pages")
    op.drop_table("note_pages")
    op.drop_index("ix_study_sets_owner_id", table_name="study_sets")
    op.drop_table("study_sets")
