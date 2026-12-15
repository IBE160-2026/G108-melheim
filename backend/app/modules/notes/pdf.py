"""Reading a PDF in memory into pages of text (FR-5, FR-7, AD-4, NFR-6).

The file is never stored: only the text of each page is. `page_no` 1 is the first page
of the file, also when it has no text. Lines that repeat on more than half the pages
(headers and footers) and lines that are only a page number are removed first.
"""

import io
import re
import unicodedata
from dataclasses import dataclass

from pypdf import PdfReader

from app.core.errors import AppError, ErrorCode

MAX_BYTES = 10 * 1024 * 1024
MAX_PAGES = 30
MIN_PAGES_FOR_REPEATS = 3
MAX_NAME_CHARS = 80
PDF_MAGIC = b"%PDF-"

# «Side 3», «Side 3 av 14», «Page 3 of 14», «3 / 14»: a page number wherever it stands.
_LABELLED_PAGE_NUMBER = re.compile(
    r"^[\-–—\s]*(?:(?:side|page|s\.?)\s*\d{1,4}(?:\s*(?:av|of|/)\s*\d{1,4})?"
    r"|\d{1,4}\s*(?:av|of|/)\s*\d{1,4})[\-–—\s]*$",
    re.IGNORECASE,
)
# «3» or «- 3 -»: a page number only as the first or last lines of a page. A year or a table
# value in the middle of the text stays.
_BARE_PAGE_NUMBER = re.compile(r"^[\-–—\s]*\d{1,4}[\-–—\s]*$")
EDGE_LINES = 2
# A word split over two lines: a hyphen, a line break and a lower-case letter.
_SPLIT_WORD = re.compile(r"(?<=[^\W\d_])[\-‐‑]\s*\n\s*(?=[a-zæøåäöüéè])", re.UNICODE)


@dataclass(frozen=True)
class PdfPage:
    page_no: int
    text: str


def _line_key(line: str) -> str:
    """A line with its numbers blanked, so «Forelesning 3 – side 4» repeats across pages."""
    return re.sub(r"\d+", "#", " ".join(line.split())).casefold()


def _is_edge(index: int, count: int) -> bool:
    return index < EDGE_LINES or index >= count - EDGE_LINES


def strip_repeated_lines(pages: list[str]) -> list[str]:
    """Remove page numbers and, with at least 3 pages, headers and footers.

    A header or footer is a line among the first or last two lines of a page that, with its
    numbers blanked, is on more than half of the pages. Body text is never removed this way.
    """
    kept: list[list[tuple[str, bool]]] = []  # (line, is it an edge line) for each page
    for text in pages:
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        page: list[tuple[str, bool]] = []
        for index, line in enumerate(lines):
            edge = _is_edge(index, len(lines))
            if _LABELLED_PAGE_NUMBER.match(line) or (edge and _BARE_PAGE_NUMBER.match(line)):
                continue
            page.append((line, edge))
        kept.append(page)
    repeated: set[str] = set()
    if len(pages) >= MIN_PAGES_FOR_REPEATS:
        seen_on: dict[str, int] = {}
        for page in kept:
            for key in {_line_key(line) for line, edge in page if edge}:
                seen_on[key] = seen_on.get(key, 0) + 1
        repeated = {key for key, count in seen_on.items() if count * 2 > len(pages)}
    return [
        "\n".join(line for line, edge in page if not (edge and _line_key(line) in repeated))
        for page in kept
    ]


def _join_split_words(text: str) -> str:
    return _SPLIT_WORD.sub("", text)


def file_name_to_set_name(filename: str) -> str:
    """The file name without `.pdf`, cut to 80 characters (FR-7)."""
    base = filename.replace("\\", "/").rsplit("/", 1)[-1]
    if base.lower().endswith(".pdf"):
        base = base[:-4]
    # No NUL or control characters: Postgres refuses NUL, and a name is shown on one line.
    base = "".join(char for char in base if char.isprintable())
    return unicodedata.normalize("NFC", base).strip()[:MAX_NAME_CHARS].rstrip()


def read_pages(data: bytes) -> list[PdfPage]:
    """The pages of a PDF with text, by page number. Raises AppError when it cannot be used.

    Checks in order (Story 2.5): size, `%PDF-` start (`not_pdf`), encryption that an empty
    password does not open (`pdf_encrypted`), page count, any other pypdf failure
    (`pdf_damaged`), then that there is some text (`pdf_no_text`).
    """
    if len(data) > MAX_BYTES:
        raise AppError(ErrorCode.FILE_TOO_LARGE, 413, field="file")
    if not data.startswith(PDF_MAGIC):
        raise AppError(ErrorCode.NOT_PDF, 422, field="file")
    try:
        reader = PdfReader(io.BytesIO(data))
        if reader.is_encrypted and not reader.decrypt(""):
            raise AppError(ErrorCode.PDF_ENCRYPTED, 422, field="file")
        count = len(reader.pages)
        if count == 0:  # a file with no pages at all is broken, not scanned
            raise AppError(ErrorCode.PDF_DAMAGED, 422, field="file")
        if count > MAX_PAGES:
            raise AppError(ErrorCode.TOO_MANY_PAGES, 422, field="file", params={"n": count})
        raw = [reader.pages[i].extract_text() or "" for i in range(count)]
    except AppError:
        raise
    except Exception:  # pypdf raises many types for broken files; none may reach the student
        raise AppError(ErrorCode.PDF_DAMAGED, 422, field="file") from None
    cleaned = strip_repeated_lines(
        [unicodedata.normalize("NFC", text.replace("\x00", "")) for text in raw]
    )
    pages = [
        PdfPage(page_no=index + 1, text=_join_split_words(text).strip())
        for index, text in enumerate(cleaned)
    ]
    pages = [page for page in pages if page.text]
    if not pages:
        raise AppError(ErrorCode.PDF_NO_TEXT, 422, field="file")
    return pages
