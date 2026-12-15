"""HTTP routes of the practice slice: /api/study-sets/{id}/completions."""

import uuid
from typing import Annotated, Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.modules.identity.deps import current_user
from app.modules.identity.models import User
from app.modules.practice import service
from app.modules.study_sets.service import parse_set_id

router = APIRouter(prefix="/api/study-sets", tags=["practice"])


class CompletionRequest(BaseModel):
    # Made by the frontend at the start of the round or quiz.
    attempt_id: uuid.UUID
    # Only `round` is accepted until the quiz stories; the enum is final.
    kind: Literal["quiz", "round"]


class CompletionResult(BaseModel):
    kind: Literal["quiz", "round"]
    correct: int
    total: int
    xp_earned: int
    first_today: bool


@router.post("/{set_id}/completions")
def create_completion(
    set_id: str,
    body: CompletionRequest,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> CompletionResult:
    result = service.complete(db, user.id, parse_set_id(set_id), body.attempt_id, body.kind)
    return CompletionResult(
        kind=result.kind,  # type: ignore[arg-type]
        correct=result.correct,
        total=result.total,
        xp_earned=result.xp_earned,
        first_today=result.first_today,
    )
