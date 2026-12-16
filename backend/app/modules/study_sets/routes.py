"""HTTP routes of the study_sets slice: /api/study-sets."""

import uuid
from datetime import datetime
from typing import Annotated, Literal

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, Header, UploadFile, status
from pydantic import BaseModel
from sqlalchemy.orm import Session, sessionmaker

from app.core.db import get_db, get_session_factory
from app.core.settings import Settings, get_settings
from app.modules.generation.service import ai_mode_on
from app.modules.generation.types import Cause
from app.modules.identity.deps import current_user
from app.modules.identity.models import User
from app.modules.notes.service import MAX_UPLOAD_BYTES
from app.modules.study_sets import service
from app.modules.study_sets.models import Item

router = APIRouter(prefix="/api/study-sets", tags=["study_sets"])

Lang = Literal["nb", "nn", "en"]


class SetCreated(BaseModel):
    id: uuid.UUID


class SetSummary(BaseModel):
    """One card on home (FR-28)."""

    id: uuid.UUID
    name: str
    created_at: datetime
    item_count: int
    cause: Cause


class SetStatus(BaseModel):
    """What the making screen polls (AD-5)."""

    id: uuid.UUID
    name: str
    status: Literal["making", "ready"]
    ai_mode: bool
    # Start of the wait, so a reload shows the same «Har ventet» time.
    created_at: datetime


class ItemOut(BaseModel):
    # The quiz answers name items by this id (Story 3.3).
    id: uuid.UUID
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
        id=item.id,
        position=item.position,
        question=item.question,
        options=[item.option_0, item.option_1, item.option_2],
        correct_index=item.correct_index,
        quote=item.quote,
        page_no=item.page_no,
    )


@router.post("", status_code=status.HTTP_202_ACCEPTED)
def create_study_set(
    background: BackgroundTasks,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
    factory: Annotated[sessionmaker[Session], Depends(get_session_factory)],
    settings: Annotated[Settings, Depends(get_settings)],
    # Multipart form: no length caps here, notes.service checks FR-6/FR-7 so every limit
    # gets its own code. A PDF takes the place of the text (AD-14, AD-4).
    name: Annotated[str, Form()] = "",
    lang: Annotated[Lang, Form()] = "nb",
    text: Annotated[str, Form()] = "",
    file: Annotated[UploadFile | None, File()] = None,
    # Which tab the form was on. Only «pdf» matters: no file then gives `no_file` (FR-9).
    source: Annotated[Literal["pdf", "text"] | None, Form()] = None,
    idempotency_key: Annotated[str | None, Header()] = None,
) -> SetCreated:
    upload = None
    if file is not None and file.filename:
        # One byte over the limit is enough to refuse it, so a huge body is never held whole.
        data = file.file.read(MAX_UPLOAD_BYTES + 1)
        upload = service.Upload(filename=file.filename, data=data)
    study_set, is_new = service.create_study_set(
        db, user.id, name, lang, text, upload, idempotency_key, source
    )
    if is_new:
        # The job gets only the set id and opens its own session (AD-5).
        background.add_task(service.finish_set, factory, study_set.id, settings=settings)
    return SetCreated(id=study_set.id)


@router.get("")
def list_study_sets(
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> list[SetSummary]:
    return [
        SetSummary(
            id=study_set.id,
            name=study_set.name,
            created_at=study_set.created_at,
            item_count=count,
            cause=study_set.cause,  # type: ignore[arg-type]  # never NULL once ready
        )
        for study_set, count in service.list_sets(db, user.id)
    ]


@router.delete("/{set_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_study_set(
    set_id: str,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> None:
    service.delete_set(db, user.id, service.parse_set_id(set_id))


@router.get("/{set_id}/status")
def get_study_set_status(
    set_id: str,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> SetStatus:
    study_set = service.get_status(db, user.id, service.parse_set_id(set_id))
    return SetStatus(
        id=study_set.id,
        name=study_set.name,
        status=study_set.status,  # type: ignore[arg-type]
        ai_mode=ai_mode_on(settings),
        created_at=study_set.created_at,
    )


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
