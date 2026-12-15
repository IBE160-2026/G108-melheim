"""Notes input checks and page storage (FR-6, FR-7, AD-4).

`study_sets` calls these before a set exists. Words are whitespace-separated
tokens; characters are Unicode code points after trimming.
"""

import unicodedata
import uuid
from dataclasses import dataclass

from sqlalchemy.orm import Session

from app.core.errors import AppError, ErrorCode
from app.modules.notes import repo

MAX_WORDS = 15_000
MAX_NAME_CHARS = 80
DEFAULT_NAME_WORDS = 5


@dataclass(frozen=True)
class PageText:
    """One page of notes as the generator and the checker read it."""

    page_no: int | None
    text: str


@dataclass(frozen=True)
class CheckedNotes:
    name: str
    text: str


def clean(raw: str) -> str:
    """Drop NUL characters (Postgres refuses them) and lone surrogates (they cannot be
    written as UTF-8), so odd input gives a normal answer and never a 500 (NFR-11)."""
    return raw.replace("\x00", "").encode("utf-8", "ignore").decode("utf-8")


def normalize_text(raw: str) -> str:
    """One Unicode form, trimmed. The seed is computed from this text (AD-7)."""
    return unicodedata.normalize("NFC", clean(raw)).strip()


def default_name(text: str) -> str:
    """The first five words of the text, cut to 80 characters (FR-7)."""
    return " ".join(text.split()[:DEFAULT_NAME_WORDS])[:MAX_NAME_CHARS].rstrip()


def check_pasted(raw_name: str, raw_text: str) -> CheckedNotes:
    """Check a name and pasted text in form order; raise AppError at the first problem.

    An empty name becomes the default name, which can never be too long.
    """
    # Count code points of the trimmed name as typed, before any Unicode normalisation.
    name = clean(raw_name).strip()
    if len(name) > MAX_NAME_CHARS:
        raise AppError(ErrorCode.NAME_TOO_LONG, 422, field="name")
    name = unicodedata.normalize("NFC", name)
    text = normalize_text(raw_text)
    if not text:
        raise AppError(ErrorCode.TEXT_EMPTY, 422, field="text")
    words = len(text.split())
    if words > MAX_WORDS:
        raise AppError(ErrorCode.TEXT_TOO_LONG, 422, field="text", params={"n": words})
    return CheckedNotes(name=name or default_name(text), text=text)


def add_pasted_page(db: Session, set_id: uuid.UUID, text: str) -> None:
    """Store pasted text as its one page (inside the caller's transaction)."""
    repo.add_page(db, set_id, None, text)


def pages_of(db: Session, set_id: uuid.UUID) -> list[PageText]:
    """The stored pages of a set as the generator reads them."""
    return [PageText(page_no=row.page_no, text=row.text) for row in repo.pages_of(db, set_id)]
