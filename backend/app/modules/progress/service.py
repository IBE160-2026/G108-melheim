"""Progress numbers, derived from the completions of the practice slice (AD-12)."""

import uuid
from dataclasses import dataclass

from sqlalchemy.orm import Session

from app.modules.practice import service as practice


@dataclass(frozen=True)
class Progress:
    total_xp: int


def get_progress(db: Session, owner_id: uuid.UUID) -> Progress:
    return Progress(total_xp=practice.total_xp(db, owner_id))
