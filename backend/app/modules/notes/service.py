"""Notes input checks and page storage (FR-6, FR-7, AD-4).

`study_sets` calls these before a set exists. Words are whitespace-separated
tokens; characters are Unicode code points after trimming.
"""

import unicodedata
import uuid
from dataclasses import dataclass

from sqlalchemy.orm import Session

from app.core.errors import AppError, ErrorCode
from app.modules.notes import pdf, repo

MAX_WORDS = 15_000
MAX_NAME_CHARS = 80
DEFAULT_NAME_WORDS = 5
MAX_UPLOAD_BYTES = pdf.MAX_BYTES


@dataclass(frozen=True)
class PageText:
    """One page of notes as the generator and the checker read it."""

    page_no: int | None
    text: str


@dataclass(frozen=True)
class CheckedNotes:
    """Checked notes: pasted text is one page with `page_no` None, a PDF has numbered pages."""

    name: str
    pages: list[PageText]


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


def _check_name(raw_name: str) -> str:
    """Count code points of the trimmed name as typed, before any Unicode normalisation."""
    name = clean(raw_name).strip()
    if len(name) > MAX_NAME_CHARS:
        raise AppError(ErrorCode.NAME_TOO_LONG, 422, field="name")
    return unicodedata.normalize("NFC", name)


def _check_words(pages: list[PageText], field: str) -> None:
    words = sum(len(page.text.split()) for page in pages)
    if words > MAX_WORDS:
        raise AppError(ErrorCode.TEXT_TOO_LONG, 422, field=field, params={"n": words})


def check_pasted(raw_name: str, raw_text: str) -> CheckedNotes:
    """Check a name and pasted text in form order; raise AppError at the first problem.

    An empty name becomes the default name, which can never be too long.
    """
    name = _check_name(raw_name)
    text = normalize_text(raw_text)
    if not text:
        raise AppError(ErrorCode.TEXT_EMPTY, 422, field="text")
    pages = [PageText(page_no=None, text=text)]
    _check_words(pages, "text")
    return CheckedNotes(name=name or default_name(text), pages=pages)


def check_no_file(raw_name: str) -> None:
    """The PDF tab was used but no file came: name first, then `no_file` (AD-14 order)."""
    _check_name(raw_name)
    raise AppError(ErrorCode.NO_FILE, 422, field="file")


def check_pdf(raw_name: str, filename: str, data: bytes) -> CheckedNotes:
    """Check a name and an uploaded PDF in the AD-14 order (see `pdf.read_pages`).

    The file is read in memory and never stored (NFR-6). An empty name becomes the file
    name without `.pdf`, cut to 80 characters (FR-7).
    """
    name = _check_name(raw_name)
    pdf_pages = pdf.read_pages(data)
    pages = [PageText(page_no=page.page_no, text=normalize_text(page.text)) for page in pdf_pages]
    pages = [page for page in pages if page.text]
    if not pages:
        raise AppError(ErrorCode.PDF_NO_TEXT, 422, field="file")
    _check_words(pages, "file")
    return CheckedNotes(
        name=name or pdf.file_name_to_set_name(filename) or default_name(pages[0].text),
        pages=pages,
    )


def add_pages(db: Session, set_id: uuid.UUID, pages: list[PageText]) -> None:
    """Store the checked pages of a new set (inside the caller's transaction)."""
    for page in pages:
        repo.add_page(db, set_id, page.page_no, page.text)


def pages_of(db: Session, set_id: uuid.UUID) -> list[PageText]:
    """The stored pages of a set as the generator reads them."""
    return [PageText(page_no=row.page_no, text=row.text) for row in repo.pages_of(db, set_id)]
