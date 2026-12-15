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

# «3», «- 3 -», «Side 3», «Side 3 av 14», «Page 3 of 14», «3 / 14».
_PAGE_NUMBER_LINE = re.compile(
    r"^[\-–—\s]*(?:(?:side|page|s\.?)\s*)?\d{1,4}(?:\s*(?:av|of|/)\s*\d{1,4})?[\-–—\s]*$",
    re.IGNORECASE,
)
# A word split over two lines: a hyphen, a line break and a lower-case letter.
_SPLIT_WORD = re.compile(r"(?<=[^\W\d_])[\-‐‑]\s*\n\s*(?=[a-zæøåäöüéè])", re.UNICODE)


@dataclass(frozen=True)
class PdfPage:
    page_no: int
    text: str


def _line_key(line: str) -> str:
    """A line with its numbers blanked, so «Forelesning 3 – side 4» repeats across pages."""
    return re.sub(r"\d+", "#", " ".join(line.split())).casefold()


def strip_repeated_lines(pages: list[str]) -> list[str]:
    """Remove page-number lines, and, with at least 3 pages, lines on more than half of them."""
    lines_per_page = [
        [line.strip() for line in text.splitlines() if not _PAGE_NUMBER_LINE.match(line.strip())]
        for text in pages
    ]
    repeated: set[str] = set()
    if len(pages) >= MIN_PAGES_FOR_REPEATS:
        seen_on: dict[str, int] = {}
        for lines in lines_per_page:
            for key in {_line_key(line) for line in lines if line}:
                seen_on[key] = seen_on.get(key, 0) + 1
        repeated = {key for key, count in seen_on.items() if count * 2 > len(pages)}
    return [
        "\n".join(line for line in lines if line and _line_key(line) not in repeated)
        for lines in lines_per_page
    ]


def _join_split_words(text: str) -> str:
    return _SPLIT_WORD.sub("", text)


def file_name_to_set_name(filename: str) -> str:
    """The file name without `.pdf`, cut to 80 characters (FR-7)."""
    base = filename.replace("\\", "/").rsplit("/", 1)[-1]
    if base.lower().endswith(".pdf"):
        base = base[:-4]
    return unicodedata.normalize("NFC", base).strip()[:MAX_NAME_CHARS].rstrip()


def read_pages(data: bytes) -> list[PdfPage]:
    """The pages of a PDF with text, by page number. Raises AppError when it cannot be used.

    Checks in order: size, page count, then that there is some text. Read problems (not a
    PDF, damaged, password-protected, no text) all answer `invalid_input` on the file field
    for now; Story 2.5 gives each its own code.
    """
    if len(data) > MAX_BYTES:
        raise AppError(ErrorCode.FILE_TOO_LARGE, 413, field="file")
    try:
        reader = PdfReader(io.BytesIO(data))
        if reader.is_encrypted and not reader.decrypt(""):
            raise AppError(ErrorCode.INVALID_INPUT, 422, field="file")
        count = len(reader.pages)
        if count > MAX_PAGES:
            raise AppError(ErrorCode.TOO_MANY_PAGES, 422, field="file", params={"n": count})
        raw = [reader.pages[i].extract_text() or "" for i in range(count)]
    except AppError:
        raise
    except Exception:  # pypdf raises many types for broken files; none may reach the student
        raise AppError(ErrorCode.INVALID_INPUT, 422, field="file") from None
    cleaned = strip_repeated_lines(
        [unicodedata.normalize("NFC", text.replace("\x00", "")) for text in raw]
    )
    pages = [
        PdfPage(page_no=index + 1, text=_join_split_words(text).strip())
        for index, text in enumerate(cleaned)
    ]
    pages = [page for page in pages if page.text]
    if not pages:
        raise AppError(ErrorCode.INVALID_INPUT, 422, field="file")
    return pages
