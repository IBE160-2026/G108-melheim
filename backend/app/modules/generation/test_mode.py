"""Test-mode generator: makes items from the notes without AI (FR-19, AD-6).

Story 2.1 keeps the rules simple; Story 2.2 replaces them with the addendum
section 1.3 rules. Every choice comes from the seed, so the same notes always
give the same set (FR-19).
"""

import random
import re

from app.modules.generation.types import MAX_ITEMS, CandidateItem
from app.modules.notes.service import PageText

BLANK = "_____"
# A sentence longer than this is not used: its quote would fill the screen (the full
# rules in Story 2.2 use about 8 to 30 words).
MAX_SENTENCE_WORDS = 40
MIN_ANSWER_LETTERS = 4
# A sentence ends at ., ! or ? followed by a space (or a line break).
SENTENCE_END = re.compile(r"(?<=[.!?])\s+")
# A word is a run of letters, digits and inner hyphens or apostrophes.
WORD = re.compile(r"[^\W\d_]+(?:['’-][^\W\d_]+)*")


def split_sentences(text: str) -> list[str]:
    parts = (" ".join(part.split()) for part in SENTENCE_END.split(text))
    return [part for part in parts if part]


def _words(sentence: str) -> list[str]:
    return WORD.findall(sentence)


class TestModeGenerator:
    """`Generator` adapter without any network call."""

    __test__ = False  # not a pytest class

    def __init__(self, seed: str, max_items: int = MAX_ITEMS) -> None:
        self.seed = seed
        self.max_items = max_items

    def generate(self, pages: list[PageText], lang: str) -> list[CandidateItem]:
        text = "\n".join(page.text for page in pages)
        pool = self._distractor_pool(text)
        items: list[CandidateItem] = []
        for index, sentence in enumerate(split_sentences(text)):
            if len(items) >= self.max_items:
                break
            item = self._item_from(sentence, index, pool)
            if item is not None:
                items.append(item)
        return items

    @staticmethod
    def _distractor_pool(text: str) -> dict[str, str]:
        """Words of at least four letters, one form per case-folded word, sorted."""
        found: dict[str, str] = {}
        for word in _words(text):
            if len(word) >= MIN_ANSWER_LETTERS:
                found.setdefault(word.casefold(), word)
        return dict(sorted(found.items()))

    def _item_from(self, sentence: str, index: int, pool: dict[str, str]) -> CandidateItem | None:
        rng = random.Random(f"{self.seed}:{index}")
        words = _words(sentence)
        if len(sentence.split()) > MAX_SENTENCE_WORDS:
            return None
        # Not the first word, and not a word that is also the first word (the blank would
        # then start the question).
        first = words[0].casefold() if words else ""
        candidates = [
            w for w in words[1:] if len(w) >= MIN_ANSWER_LETTERS and w.casefold() != first
        ]
        if not candidates:
            return None
        answer = rng.choice(candidates)
        in_sentence = {w.casefold() for w in words}
        wrong_pool = [form for key, form in pool.items() if key not in in_sentence]
        if len(wrong_pool) < 2:
            return None
        options = [answer, *rng.sample(wrong_pool, 2)]
        rng.shuffle(options)
        blanked = re.sub(
            rf"(?<![\w'’-]){re.escape(answer)}(?![\w'’-])", BLANK, sentence, flags=re.IGNORECASE
        )
        return CandidateItem(
            question=blanked,
            options=options,
            correct_index=options.index(answer),
            quote=sentence,
        )
