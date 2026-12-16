"""Creating and reading study sets (FR-4, FR-6, FR-7, FR-13, AD-5, AD-10).

The set is saved as `making` and a background job fills in its items (Story 2.3).
"""

import logging
import uuid
from dataclasses import dataclass

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, sessionmaker

from app.core import clock
from app.core.errors import AppError, ErrorCode
from app.core.settings import Settings
from app.modules.generation import service as generation
from app.modules.generation.types import Cause, GenerationResult
from app.modules.notes import service as notes
from app.modules.study_sets import repo
from app.modules.study_sets.models import Item, StudySet

logger = logging.getLogger(__name__)

MAX_KEY_CHARS = 100
SAMPLE_SET_KEY = "seed-sample-set"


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


def _item_rows(set_id: uuid.UUID, result: GenerationResult) -> list[Item]:
    return [
        Item(
            id=uuid.uuid4(),
            set_id=set_id,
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


@dataclass(frozen=True)
class Upload:
    """A PDF sent with the form: its file name and bytes (read in memory, never stored)."""

    filename: str
    data: bytes


def create_study_set(
    db: Session,
    owner_id: uuid.UUID,
    name: str,
    lang: str,
    text: str,
    upload: Upload | None = None,
    idempotency_key: str | None = None,
    source: str | None = None,
) -> tuple[StudySet, bool]:
    """Check the input (the PDF if one was sent, else the text), prove with a dry run that an
    item can be made, then save the set as `making` with its pages. Returns the set and
    whether it is new (AD-5).

    The same key from the same student returns the stored set and makes no second
    one, also when two requests race for the key. Nothing is saved when a check
    fails or no item can be made. The caller schedules `finish_set` for a new set.
    """
    key = _clean_key(idempotency_key)
    # Checks first, so a replayed key never skips validation of what was sent.
    if upload is None and source == "pdf":
        notes.check_no_file(name)  # the PDF tab with no file: `no_file`, not `text_empty`
    checked = (
        notes.check_pdf(name, upload.filename, upload.data)
        if upload is not None
        else notes.check_pasted(name, text)
    )
    if key is not None:
        existing = repo.get_set_by_key(db, owner_id, key)
        if existing is not None:
            return existing, False

    pages = checked.pages
    seed = generation.seed_for(pages)
    # The dry run: if it finds nothing, the student hears it now, on add notes.
    if not generation.make_items(pages, lang, seed).items:
        raise AppError(ErrorCode.NO_ITEMS, 422)

    study_set = StudySet(
        id=uuid.uuid4(),
        owner_id=owner_id,
        name=checked.name,
        lang=lang,
        cause=None,
        status="making",
        idempotency_key=key,
        seed=seed,
        created_at=clock.now(),
    )
    try:
        # The set row must exist before its note page (foreign key), so add it first.
        repo.add_set(db, study_set)
        notes.add_pages(db, study_set.id, checked.pages)
        db.commit()
    except IntegrityError:
        # Lost the race for the unique key: answer with the winner's set, never a 500.
        db.rollback()
        winner = repo.get_set_by_key(db, owner_id, key) if key is not None else None
        if winner is None:
            raise
        return winner, False
    return study_set, True


def _clean_key(raw: str | None) -> str | None:
    if raw is None:
        return None
    key = raw.strip()
    if not key:
        return None
    if len(key) > MAX_KEY_CHARS:
        raise AppError(ErrorCode.INVALID_INPUT, 422, field="idempotency_key")
    return key


def finish_set(
    factory: sessionmaker[Session],
    set_id: uuid.UUID,
    cause: Cause | None = None,
    settings: Settings | None = None,
) -> None:
    """The background job: make the items of a `making` set and mark it `ready`.

    Given only the set id (and the settings, which decide AI or test mode); opens its own
    session. Without settings the items come from test mode (seed, startup recovery). Items,
    status and cause are saved in one transaction. If the set is gone by then, nothing is
    saved. Never raises: an unexpected failure is logged and the set stays `making` for
    startup recovery.
    A set for which no item can be made is removed (the dry run makes that very rare).
    """
    with factory() as db:
        try:
            study_set = repo.get_set_for_job(db, set_id)
            if study_set is None or study_set.status != "making":
                return
            pages = notes.pages_of(db, set_id)
            result = generation.make_items(pages, study_set.lang, study_set.seed, settings)
            if not result.items:
                logger.error("Study set %s: no items in the background job; removing it", set_id)
                repo.delete_set_for_job(db, set_id)
                db.commit()
                return
            if not repo.mark_ready(
                db, set_id, cause or result.cause, result.model, result.prompt_version
            ):
                db.rollback()
                return
            repo.add_items(db, _item_rows(set_id, result))
            db.commit()
        except Exception:
            # Leave the set `making`: a transient error must not delete the student's
            # notes, and startup recovery finishes it at the next start (AD-5).
            db.rollback()
            logger.exception("Study set %s: the background job failed", set_id)


def create_ready_set(
    factory: sessionmaker[Session],
    owner_id: uuid.UUID,
    name: str,
    lang: str,
    upload: Upload,
    cause: Cause,
) -> uuid.UUID:
    """Make a set in-line, through the same save path as the background job (AD-5, Seeding).

    Used by the seed: the set is saved as `making`, then `finish_set` fills it in with the
    given cause (`sample`). Raises if the set is not `ready` afterwards.
    """
    with factory() as db:
        study_set, _ = create_study_set(
            db, owner_id, name, lang, "", upload=upload, idempotency_key=SAMPLE_SET_KEY
        )
        set_id = study_set.id
    finish_set(factory, set_id, cause)
    with factory() as db:
        made = repo.get_set(db, owner_id, set_id)
        if made is None or made.status != "ready":
            raise RuntimeError(f"Study set {set_id} was not made")
    return set_id


def count_sets(db: Session, owner_id: uuid.UUID) -> int:
    return repo.count_sets(db, owner_id)


def recover_making(factory: sessionmaker[Session], key_is_set: bool) -> int:
    """At startup: finish sets left in `making` by a stopped backend (AD-5).

    They are made in test mode, with cause `no_key` when no key is set and
    `timeout` otherwise. Returns how many were found.
    """
    with factory() as db:
        ids = repo.making_set_ids(db)
    cause: Cause = "timeout" if key_is_set else "no_key"
    for set_id in ids:
        finish_set(factory, set_id, cause)
    return len(ids)


def get_status(db: Session, owner_id: uuid.UUID, set_id: uuid.UUID) -> StudySet:
    study_set = repo.get_set(db, owner_id, set_id)
    if study_set is None:
        raise AppError(ErrorCode.NOT_FOUND, 404)
    return study_set


def get_set(db: Session, owner_id: uuid.UUID, set_id: uuid.UUID) -> SetView:
    study_set = get_status(db, owner_id, set_id)
    if study_set.status != "ready":
        # Never shown half-made; the frontend goes to the making screen (AD-5).
        raise AppError(ErrorCode.SET_NOT_READY, 409)
    return SetView(study_set=study_set, items=repo.items_of(db, owner_id, set_id))


def list_sets(db: Session, owner_id: uuid.UUID) -> list[tuple[StudySet, int]]:
    """The student's ready sets with item counts, newest first. Sets in `making` are left out."""
    return repo.list_ready(db, owner_id)


def delete_set(db: Session, owner_id: uuid.UUID, set_id: uuid.UUID) -> None:
    """Delete a ready set with its notes and items (FR-29).

    Someone else's or an unknown set (also a second delete) is `not_found`; a set still
    in `making` is `set_not_ready`, so the background job never loses its set.
    """
    study_set = get_status(db, owner_id, set_id)
    if study_set.status != "ready":
        raise AppError(ErrorCode.SET_NOT_READY, 409)
    if not repo.delete_set(db, owner_id, set_id):
        # Gone since the check above (a second tab), or it went back to `making`.
        db.rollback()
        raise AppError(ErrorCode.NOT_FOUND, 404)
    db.commit()
