"""Finding a quote inside a page of notes (addendum 1.2, AD-6).

Both texts are normalised the same way before they are compared: Unicode
compatibility form (ligatures), case, runs of spaces and line breaks, quotation
marks, dashes, and a hyphen at the end of a line (a word split across lines is
joined). No fuzzy matching. The page text itself is never changed: the match is
mapped back to the original characters, and that original span is what is saved
as the quote.
"""

import re
import unicodedata

_QUOTES = str.maketrans({c: '"' for c in "“”„«»‟″"} | {c: "'" for c in "‘’‚‛′`´"})
_HYPHENS = "-‐‑‒–—―−"
# The space-ignoring second try needs at least this many words, so a short quote cannot
# match by accident inside other words.
MIN_FALLBACK_WORDS = 3
_SOFT_HYPHEN = "­"
# A hyphen, a line break and a lower-case letter after a letter: one word split over lines.
_SPLIT_WORD = re.compile(r"[\-‐‑][ \t]*\n[ \t]*(?=[^\W\d_])")


def normalise(text: str) -> tuple[str, list[int], list[int]]:
    """Normalised text plus, for each of its characters, the first and the last index in
    `text` it came from (more than one character when a combining mark was composed)."""
    out: list[str] = []
    origin: list[int] = []
    last: list[int] = []
    i = 0
    while i < len(text):
        char = text[i]
        if char == _SOFT_HYPHEN:
            i += 1
            continue
        if char in _HYPHENS and i > 0 and text[i - 1].isalpha():
            split = _SPLIT_WORD.match(text, i)
            if split and text[split.end()].islower():
                i = split.end()
                continue
        if char.isspace():
            if out and out[-1] != " ":
                out.append(" ")
                origin.append(i)
                last.append(i)
            i += 1
            continue
        for piece in unicodedata.normalize("NFKC", char).casefold():
            piece = piece.translate(_QUOTES)
            if unicodedata.combining(piece) and out and out[-1] != " ":
                composed = unicodedata.normalize("NFC", out[-1] + piece)
                if len(composed) == 1:  # e + combining acute -> é
                    out[-1] = composed
                    last[-1] = i
                    continue
            out.append("-" if piece in _HYPHENS else piece)
            origin.append(i)
            last.append(i)
        i += 1
    return "".join(out), origin, last


def find_quote(quote: str, page_text: str, ignore_spaces: bool = False) -> str | None:
    """The original span of `page_text` that matches `quote`, or None when it is not there.

    A quote that occurs several times gives its first occurrence. With `ignore_spaces`
    (used for PDF pages only) a second try compares both texts with every space removed,
    because PDF extraction often adds or drops spaces inside a line. The match is still
    exact otherwise, and is mapped back to the original characters.
    """
    wanted = normalise(quote)[0].strip().rstrip("-").rstrip()
    if not wanted:
        return None
    haystack, origin, last = normalise(page_text)
    start = haystack.find(wanted)
    if start >= 0:
        end = start + len(wanted) - 1
        return page_text[origin[start] : last[end] + 1]
    if not ignore_spaces:
        return None
    if len(wanted.split()) < MIN_FALLBACK_WORDS:
        return None
    wanted = wanted.replace(" ", "")
    kept = [i for i, char in enumerate(haystack) if char != " "]
    packed = "".join(haystack[i] for i in kept)
    start = packed.find(wanted)
    if start < 0:
        return None
    first, final = kept[start], kept[start + len(wanted) - 1]
    # The match must begin and end at a word boundary of the page, never inside a word.
    if first > 0 and haystack[first - 1].isalnum() and haystack[first].isalnum():
        return None
    if final + 1 < len(haystack) and haystack[final].isalnum() and haystack[final + 1].isalnum():
        return None
    return page_text[origin[first] : last[final] + 1]
