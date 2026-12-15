"""HTTP routes of the practice slice: /api/study-sets/{id}/completions."""

import uuid
from typing import Annotated, Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.modules.identity.deps import current_user
from app.modules.identity.models import User
from app.modules.practice import service
from app.modules.study_sets.service import parse_set_id

router = APIRouter(prefix="/api/study-sets", tags=["practice"])


class AnswerIn(BaseModel):
    # Plain str and int: a wrong id or index is `answers_mismatch` from the service, not a 422.
    item_id: str = Field(max_length=64)
    picked_index: int


class CompletionRequest(BaseModel):
    # Made by the frontend at the start of the round or quiz.
    attempt_id: uuid.UUID
    kind: Literal["quiz", "round"]
    # A quiz sends one answer per item; a round ignores it. Never a score or XP (NFR-7).
    answers: list[AnswerIn] | None = Field(default=None, max_length=100)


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
    result = service.complete(
        db,
        user.id,
        parse_set_id(set_id),
        body.attempt_id,
        body.kind,
        [(a.item_id, a.picked_index) for a in body.answers] if body.answers is not None else None,
    )
    return CompletionResult(
        kind=result.kind,  # type: ignore[arg-type]
        correct=result.correct,
        total=result.total,
        xp_earned=result.xp_earned,
        first_today=result.first_today,
    )
