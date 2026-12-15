"""Creating and reading study sets (FR-4, FR-6, FR-7, FR-13, AD-5, AD-10).

Story 2.1 makes the set synchronously in one transaction; Story 2.3 moves
generation to a background job.
"""

import uuid
from dataclasses import dataclass

from sqlalchemy.orm import Session

from app.core import clock
from app.core.errors import AppError, ErrorCode
from app.modules.generation import service as generation
from app.modules.notes import service as notes
from app.modules.study_sets import repo
from app.modules.study_sets.models import Item, StudySet


@dataclass(frozen=True)
class SetView:
    study_set: StudySet
    items: list[Item]


def parse_set_id(raw: str) -> uuid.UUID:
    """A malformed id is the same `not_found` as an unknown one."""
    try:
        return uuid.UUID(raw)
    except ValueError:
        raise AppError(ErrorCode.NOT_FOUND, 404) from None


def create_from_text(db: Session, owner_id: uuid.UUID, name: str, lang: str, text: str) -> StudySet:
    """Check the input, make the items in test mode and save everything together.

    Nothing is saved when a check fails or no item can be made.
    """
    checked = notes.check_pasted(name, text)
    pages = [notes.PageText(page_no=None, text=checked.text)]
    seed = generation.seed_for(pages)
    result = generation.make_items(pages, lang, seed)
    if not result.items:
        raise AppError(ErrorCode.NO_ITEMS, 422)

    study_set = StudySet(
        id=uuid.uuid4(),
        owner_id=owner_id,
        name=checked.name,
        lang=lang,
        cause=result.cause,
        seed=seed,
        created_at=clock.now(),
    )
    items = [
        Item(
            id=uuid.uuid4(),
            set_id=study_set.id,
            position=position,
            question=item.question,
            option_0=item.options[0],
            option_1=item.options[1],
            option_2=item.options[2],
            correct_index=item.correct_index,
            quote=item.quote,
            page_no=item.page_no,
        )
        for position, item in enumerate(result.items)
    ]
    # The set row must exist before its note page (foreign key), so add it first.
    repo.add_set(db, study_set)
    notes.add_pasted_page(db, study_set.id, checked.text)
    repo.add_items(db, items)
    db.commit()
    return study_set


def get_set(db: Session, owner_id: uuid.UUID, set_id: uuid.UUID) -> SetView:
    study_set = repo.get_set(db, owner_id, set_id)
    if study_set is None:
        raise AppError(ErrorCode.NOT_FOUND, 404)
    return SetView(study_set=study_set, items=repo.items_of(db, owner_id, set_id))
