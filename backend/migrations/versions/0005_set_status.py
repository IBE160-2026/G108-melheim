"""Study set status and idempotency key (Story 2.3, AD-5).

`cause` becomes nullable (NULL while the set is `making`). Sets that exist
before this migration are finished sets, so they get `status = 'ready'`.

Revision ID: 0005
Revises: 0004
Create Date: 2026-12-15
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0005"
down_revision: str | None = "0004"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    with op.batch_alter_table("study_sets") as batch:
        batch.add_column(
            sa.Column("status", sa.String(length=10), nullable=False, server_default="ready")
        )
        batch.add_column(sa.Column("idempotency_key", sa.String(length=100), nullable=True))
        batch.alter_column("cause", existing_type=sa.String(length=20), nullable=True)
        batch.create_check_constraint("ck_study_sets_status", "status IN ('making', 'ready')")
        batch.create_unique_constraint("uq_study_sets_owner_key", ["owner_id", "idempotency_key"])


def downgrade() -> None:
    with op.batch_alter_table("study_sets") as batch:
        batch.drop_constraint("uq_study_sets_owner_key", type_="unique")
        batch.drop_constraint("ck_study_sets_status", type_="check")
        batch.alter_column("cause", existing_type=sa.String(length=20), nullable=False)
        batch.drop_column("idempotency_key")
        batch.drop_column("status")
