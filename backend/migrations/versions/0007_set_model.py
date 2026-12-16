"""Model and prompt version on study sets (Story 4.1, AD-3, AD-8).

Both are NULL while a set is `making`, in test mode (model) and on sets made before
this migration.

Revision ID: 0007
Revises: 0006
Create Date: 2026-12-16
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0007"
down_revision: str | None = "0006"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    with op.batch_alter_table("study_sets") as batch:
        batch.add_column(sa.Column("model", sa.String(length=100), nullable=True))
        batch.add_column(sa.Column("prompt_version", sa.String(length=30), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table("study_sets") as batch:
        batch.drop_column("prompt_version")
        batch.drop_column("model")
