"""Test-mode generator: makes candidate items from the notes without AI (FR-19, AD-6).

The rules are the PRD addendum section 1.3 with the starting values fixed here, as
named constants below. The generator only proposes candidates: it never shuffles
options, never sets page numbers and never decides which items are kept; the shared
checker does (FR-17). Every choice is made from the seed, so the same notes give the
same candidates (FR-19).

Rules in short:
- sentences are split per page (a sentence never crosses a page);
- weak sentences are skipped (too short or long, back-pointing, links, reference lines);
- the answer word is a number, else a capitalised word, else a word seen 2 to 6 times,
  else (last choice, added here so short notes still work) any other long word; never
  a stopword, never the first word, used once per set; every occurrence is blanked;
- the two wrong options come from the same notes, are of the same kind and similar
  length and case, preferably with the same ending, and are not in the sentence;
- sentences are taken round-robin over the pages, best score first.

Not in test mode: NLP or stemming, language detection, sentences across pages,
true/false or typed answers, two-column layouts.
"""

import random
import re
from collections import Counter
from dataclasses import dataclass

from app.modules.generation.stopwords import STOPWORDS
from app.modules.generation.types import CandidateItem
from app.modules.notes.service import PageText

BLANK = "_____"
"""The blank is always this wide, so its length never gives the answer away."""

MIN_SENTENCE_WORDS = 8
MAX_SENTENCE_WORDS = 30
"""A sentence has 8 to 30 words (addendum 1.3)."""

RELAXED_MIN_WORDS = 5
RELAXED_MAX_WORDS = 40
RELAX_BELOW = 10
"""With fewer than 10 usable sentences the limits widen to 5..40 words, and sentences
that start with a back-pointing word are allowed. 40 is the quote limit (FR-11)."""

MIN_ANSWER_LETTERS = 4
"""The answer word has at least 4 characters (numbers are exempt)."""

FREQUENT_MIN = 2
FREQUENT_MAX = 6
"""A word counts as frequent when it occurs 2 to 6 times in the notes."""

MAX_LENGTH_DIFFERENCE = 3
"""A wrong option is at most 3 characters longer or shorter than the answer."""

PREFERRED_ENDINGS = ("ene", "ing", "en", "et", "er")
"""A wrong option preferably ends like the answer (checked longest first)."""

MAX_CANDIDATES = 45
"""How many candidates are handed to the checker, which keeps at most 15 (three times as
many, so the checker can drop some)."""

BACK_POINTING = frozenset(
    "dette denne disse desse this these those such slik slike derfor therefore thus".split()
)
ABBREVIATIONS = frozenset(
    (
        "f.eks. bl.a. m.a. m.fl. o.l. o.a. d.v.s. dvs. osv. ca. nr. mfl. jf. kap. fig. vs. etc. "
        "e.g. i.e. cf. approx. dr. mr. mrs. ms. prof. vol. pp. inkl. ekskl. evt. mht. ifm. pga. "
        "t.d. u.a. s.k. kl."
    ).split()
)

# A token is a number (with spaces between thousands, or . or , inside) or a run of letters
# and digits with inner hyphens or apostrophes. "1900-tallet", "1960s" and "CO2" are one
# token each, so they are never mistaken for a number.
TOKEN = re.compile(
    r"(?<!\d)\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?!\d)"
    r"|\d+(?:[.,]\d+)*(?![^\W_]|-[^\W_])"
    r"|[^\W_]+(?:['’-][^\W_]+)*"
)
_NUMBER = re.compile(r"[\d \u00a0\u202f.,]+")
_YEAR = re.compile(r"1\d{3}|20\d{2}")
_ORDINAL = re.compile(r"\b\d{1,2}\.(?=\s+[a-zæøå])")
_URL = re.compile(r"https?://|www\.|\S+@\S+\.\S+|\b\w+\.(?:com|org|no|net|edu)\b", re.IGNORECASE)
_BULLET = re.compile(r"^\s*(?:[-*•–]\s|\d{1,2}[.)]\s)")
_PARAGRAPH = re.compile(r"\n\s*\n")
_SPLIT_WORD = re.compile(r"(?<=[^\W\d_])[-‐‑][ \t]*\n[ \t]*(?=[a-zæøå])")
_CLOSERS = "\"')»”’"
_OPENERS = "\"'(«“‘"


def _is_number(word: str) -> bool:
    return word[0].isdigit() and _NUMBER.fullmatch(word) is not None


def _kind(word: str) -> str:
    """'year', 'number', 'name' (capitalised) or 'word'; wrong options match the kind."""
    if _is_number(word):
        return "year" if _YEAR.fullmatch(word) else "number"
    return "name" if word[0].isupper() else "word"


def _starts_sentence(rest: str, after_date: bool) -> bool:
    """Whether the text after a full stop and a space starts a new sentence."""
    rest = rest.lstrip(_OPENERS)
    if not rest:
        return False
    first = rest[0]
    if after_date:
        return first.isupper()
    return first.isupper() or first.isdigit()


def split_sentences(text: str) -> list[str]:
    """Sentences of one page. Copes with abbreviations, initials, decimals, dates and
    words split by a hyphen at a line break. A line starting with a bullet is its own
    paragraph, as is a blank-line separated block."""
    text = _SPLIT_WORD.sub("", text)
    blocks: list[str] = []
    for block in _PARAGRAPH.split(text):
        current: list[str] = []
        for line in block.split("\n"):
            if _BULLET.match(line) and current:
                blocks.append(" ".join(current))
                current = []
            current.append(line)
        blocks.append(" ".join(current))
    sentences: list[str] = []
    for block in blocks:
        block = " ".join(block.split())
        start = 0
        for match in re.finditer(r"[.!?]+[" + re.escape(_CLOSERS) + r"]*\s+", block):
            token = block[
                max(block.rfind(" ", start, match.start()) + 1, start) : match.start() + 1
            ]
            bare = token.lstrip(_OPENERS).rstrip(_CLOSERS)
            ends_with_dot = bare.endswith(".")
            if ends_with_dot and (
                bare.casefold() in ABBREVIATIONS
                or re.fullmatch(r"[^\W\d_]\.", bare)
                and bare[0].isupper()  # an initial: J.
                or re.fullmatch(r"(?:[^\W\d_]{1,4}\.){2,}", bare)  # f.eks. and e.g. style
            ):
                continue
            after_date = ends_with_dot and re.fullmatch(r"\d{1,2}\.", bare) is not None
            if not _starts_sentence(block[match.end() : match.end() + 6], after_date):
                continue
            sentence = block[start : match.end()].strip()
            if sentence:
                sentences.append(sentence)
            start = match.end()
        tail = block[start:].strip()
        if tail:
            sentences.append(tail)
    return sentences


def _words(sentence: str) -> list[str]:
    return TOKEN.findall(sentence)


def _is_reference(sentence: str) -> bool:
    """A link, or a line that is mostly digits and punctuation."""
    if _URL.search(sentence):
        return True
    visible = [c for c in sentence if not c.isspace()]
    letters = sum(c.isalpha() for c in visible)
    return not visible or letters / len(visible) < 0.6


@dataclass(frozen=True)
class _Sentence:
    page_index: int
    position: int
    text: str
    words: list[str]


def _usable(sentences: list[_Sentence], lo: int, hi: int, relaxed: bool) -> list[_Sentence]:
    kept = []
    for sentence in sentences:
        count = len(sentence.text.split())
        if not lo <= count <= hi or _is_reference(sentence.text) or not sentence.words:
            continue
        if not relaxed and sentence.words[0].casefold() in BACK_POINTING:
            continue
        kept.append(sentence)
    return kept


def _tier(word: str, mid_sentence_capital: bool, count: int) -> int | None:
    """Score of an answer word: 0 number, 1 capitalised, 2 frequent, 3 other. None: not allowed."""
    if _is_number(word):
        return 0
    if any(c.isdigit() for c in word):
        return None
    if len(word) < MIN_ANSWER_LETTERS or word.casefold() in STOPWORDS:
        return None
    if word[0].isupper() and mid_sentence_capital:
        return 1
    if FREQUENT_MIN <= count <= FREQUENT_MAX:
        return 2
    return 3


def _ending(word: str) -> str:
    folded = word.casefold()
    return next((e for e in PREFERRED_ENDINGS if folded.endswith(e)), "")


class TestModeGenerator:
    """`Generator` adapter without any network call."""

    __test__ = False  # not a pytest class

    def __init__(self, seed: str, max_candidates: int = MAX_CANDIDATES) -> None:
        self.seed = seed
        self.max_candidates = max_candidates

    def generate(self, pages: list[PageText], lang: str) -> list[CandidateItem]:
        """Candidates, best first. `lang` is not used: one merged stopword list (FR-19)."""
        sentences = [
            _Sentence(page_index, position, text, _words(text))
            for page_index, page in enumerate(pages)
            for position, text in enumerate(split_sentences(page.text))
        ]
        usable = _usable(sentences, MIN_SENTENCE_WORDS, MAX_SENTENCE_WORDS, relaxed=False)
        if len(usable) < RELAX_BELOW:
            usable = _usable(sentences, RELAXED_MIN_WORDS, RELAXED_MAX_WORDS, relaxed=True)
        counts, capitals, pool = self._statistics(sentences)
        used: set[str] = set()
        items: list[CandidateItem] = []
        for sentence in self._round_robin(usable, counts, capitals, len(pages)):
            if len(items) >= self.max_candidates:
                break
            item = self._item_from(sentence, counts, capitals, pool, used)
            if item is not None:
                items.append(item)
        return items

    @staticmethod
    def _statistics(
        sentences: list[_Sentence],
    ) -> tuple[Counter[str], set[str], dict[str, list[str]]]:
        """Word counts, words seen capitalised in the middle of a sentence, and the pool of
        wrong options by kind ('number', 'name', 'word'), each sorted by code point."""
        counts: Counter[str] = Counter()
        capitals: set[str] = set()
        found: dict[str, set[str]] = {"year": set(), "number": set(), "name": set(), "word": set()}
        for sentence in sentences:
            for index, word in enumerate(sentence.words):
                counts[word.casefold()] += 1
                if _is_number(word):
                    found[_kind(word)].add(word)
                elif (
                    len(word) >= MIN_ANSWER_LETTERS
                    and word.casefold() not in STOPWORDS
                    and not any(c.isdigit() for c in word)
                ):
                    if word[0].isupper() and index > 0:
                        capitals.add(word.casefold())
                        found["name"].add(word)
                    elif word[0].islower():
                        found["word"].add(word)
        return counts, capitals, {kind: sorted(words) for kind, words in found.items()}

    def _round_robin(
        self,
        usable: list[_Sentence],
        counts: Counter[str],
        capitals: set[str],
        page_count: int,
    ) -> list[_Sentence]:
        """Best sentence of each page first, then the second best of each page, and so on."""

        def score(sentence: _Sentence) -> tuple[int, int]:
            tiers = [
                t
                for i, w in enumerate(sentence.words)
                if i > 0
                and (t := _tier(w, w.casefold() in capitals, counts[w.casefold()])) is not None
            ]
            return (min(tiers) if tiers else 9, sentence.position)

        per_page: list[list[_Sentence]] = [[] for _ in range(page_count)]
        for sentence in usable:
            per_page[sentence.page_index].append(sentence)
        ranked = [sorted(page, key=score) for page in per_page]
        ordered: list[_Sentence] = []
        for rank in range(max((len(page) for page in ranked), default=0)):
            ordered.extend(page[rank] for page in ranked if rank < len(page))
        return [s for s in ordered if score(s)[0] < 9]

    def _item_from(
        self,
        sentence: _Sentence,
        counts: Counter[str],
        capitals: set[str],
        pool: dict[str, list[str]],
        used: set[str],
    ) -> CandidateItem | None:
        rng = random.Random(f"{self.seed}:{sentence.page_index}:{sentence.position}")
        first = sentence.words[0].casefold()
        in_sentence = {w.casefold() for w in sentence.words}
        by_tier: dict[int, list[str]] = {}
        # A number before a month name is a date ("12. mars"), not a good answer.
        answerable = _words(_ORDINAL.sub(" ", sentence.text))
        if answerable[:1] == sentence.words[:1]:
            answerable = answerable[1:]  # never the first word
        for word in dict.fromkeys(answerable):
            key = word.casefold()
            if key == first or key in used:
                continue
            tier = _tier(word, key in capitals, counts[key])
            if tier is not None:
                by_tier.setdefault(tier, []).append(word)
        for tier in sorted(by_tier):
            choices = sorted(by_tier[tier])
            rng.shuffle(choices)
            for answer in choices:
                wrong = self._wrong_options(answer, in_sentence, pool, rng)
                if wrong is None:
                    continue
                blanked = re.sub(
                    rf"(?<![\w'’-])(?<!\d[.,]){re.escape(answer)}(?![\w'’-])(?![.,]\d)",
                    BLANK,
                    sentence.text,
                    flags=re.IGNORECASE,
                )
                # The answer must be gone from the question, also inside a hyphenated compound
                # («Oslo-området»), and the question must not start with the blank.
                leak = rf"(?<!\w){re.escape(answer)}(?!\w)"
                if (
                    BLANK not in blanked
                    or blanked.startswith(BLANK)
                    or re.search(leak, blanked, re.IGNORECASE)
                ):
                    continue
                used.add(answer.casefold())
                return CandidateItem(
                    question=blanked,
                    options=[answer, *wrong],
                    correct_index=0,
                    quote=sentence.text,
                )
        return None

    @staticmethod
    def _wrong_options(
        answer: str, in_sentence: set[str], pool: dict[str, list[str]], rng: random.Random
    ) -> list[str] | None:
        kind = _kind(answer)
        fits = [
            w
            for w in pool[kind]
            if w.casefold() not in in_sentence
            and w.casefold() != answer.casefold()
            and abs(len(w) - len(answer)) <= MAX_LENGTH_DIFFERENCE
            and w.isupper() == answer.isupper()
            and w.islower() == answer.islower()
        ]
        ending = _ending(answer)
        preferred = [w for w in fits if ending and _ending(w) == ending]
        others = [w for w in fits if w not in preferred]
        picked = rng.sample(preferred, min(2, len(preferred)))
        if len(picked) < 2:
            picked += rng.sample(others, min(2 - len(picked), len(others)))
        return picked if len(picked) == 2 else None
