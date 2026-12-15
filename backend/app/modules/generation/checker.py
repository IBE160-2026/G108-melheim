"""The one shared checker: every candidate item passes it before it is saved (FR-17, AD-6, AD-7).

Test mode and AI mode both end here, so they accept items by the same rules.
The checker alone decides `page_no`, the saved `quote` and the option order;
a generator never does.
"""

import dataclasses
import random

from app.modules.generation.quotes import find_quote, normalise
from app.modules.generation.types import MAX_ITEMS, CandidateItem
from app.modules.notes.service import PageText

# A quote may have at most this many words (FR-11).
MAX_QUOTE_WORDS = 40


def _key(text: str) -> str:
    return normalise(text)[0].strip()


def check(candidates: list[CandidateItem], pages: list[PageText], seed: str) -> list[CandidateItem]:
    """The candidates that pass, in their given order, at most 15, ready to save.

    An item is dropped when it has no question, not exactly three different options
    (ignoring case and surrounding spaces) with an index inside them, a question seen
    before, or a quote that is over 40 words or not found inside one single page. If the
    quote is on several pages, the first of them is used. Survivors get the original text
    of the quote, the page number and their options shuffled with
    `random.Random(f"{seed}:{p}")`, p being the final position.
    """
    kept: list[CandidateItem] = []
    seen_questions: set[str] = set()
    for candidate in candidates:
        if len(kept) >= MAX_ITEMS:
            break
        checked = _check_one(candidate, pages, seed, position=len(kept))
        if checked is None:
            continue
        question_key = _key(checked.question)
        if question_key in seen_questions:
            continue
        seen_questions.add(question_key)
        kept.append(checked)
    return kept


def _check_one(
    candidate: CandidateItem, pages: list[PageText], seed: str, position: int
) -> CandidateItem | None:
    options = [option.strip() for option in candidate.options]
    if not candidate.question.strip() or len(options) != 3 or not all(options):
        return None
    if len({_key(option) for option in options}) != 3:
        return None
    if candidate.correct_index not in (0, 1, 2):
        return None
    for page in pages:
        original = find_quote(candidate.quote, page.text)
        if original is not None:
            break
    else:
        return None
    if len(original.split()) > MAX_QUOTE_WORDS:
        return None
    correct = options[candidate.correct_index]
    random.Random(f"{seed}:{position}").shuffle(options)
    return dataclasses.replace(
        candidate,
        question=candidate.question.strip(),
        options=options,
        correct_index=options.index(correct),
        quote=original,
        page_no=page.page_no,
    )
