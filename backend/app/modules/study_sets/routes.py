"""HTTP routes of the study_sets slice: /api/study-sets."""

import uuid
from datetime import datetime
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.modules.identity.deps import current_user
from app.modules.identity.models import User
from app.modules.study_sets import service
from app.modules.study_sets.models import Item

router = APIRouter(prefix="/api/study-sets", tags=["study_sets"])

Lang = Literal["nb", "nn", "en"]
Cause = Literal["ai", "no_key", "ai_refused", "timeout", "no_usable_items", "sample"]


class CreateSetIn(BaseModel):
    # No length caps here: notes.service checks FR-6/FR-7 so every limit gets its own code.
    name: str = ""
    lang: Lang = "nb"
    text: str = ""


class SetCreated(BaseModel):
    id: uuid.UUID


class ItemOut(BaseModel):
    position: int
    question: str
    options: list[str]
    correct_index: int
    quote: str
    page_no: int | None


class SetDetail(BaseModel):
    id: uuid.UUID
    name: str
    lang: Lang
    cause: Cause
    created_at: datetime
    item_count: int
    items: list[ItemOut]


def _item_out(item: Item) -> ItemOut:
    return ItemOut(
        position=item.position,
        question=item.question,
        options=[item.option_0, item.option_1, item.option_2],
        correct_index=item.correct_index,
        quote=item.quote,
        page_no=item.page_no,
    )


@router.post("", status_code=status.HTTP_201_CREATED)
def create_study_set(
    body: CreateSetIn,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> SetCreated:
    study_set = service.create_from_text(db, user.id, body.name, body.lang, body.text)
    return SetCreated(id=study_set.id)


@router.get("/{set_id}")
def get_study_set(
    set_id: str,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> SetDetail:
    view = service.get_set(db, user.id, service.parse_set_id(set_id))
    study_set = view.study_set
    return SetDetail(
        id=study_set.id,
        name=study_set.name,
        lang=study_set.lang,  # type: ignore[arg-type]
        cause=study_set.cause,  # type: ignore[arg-type]
        created_at=study_set.created_at,
        item_count=len(view.items),
        items=[_item_out(item) for item in view.items],
    )
