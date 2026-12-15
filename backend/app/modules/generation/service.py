"""`make_items`: the one place that turns notes into saved-ready items (AD-6).

Story 2.1 always uses test mode, even if a key is set; Story 4.1 adds the
OpenRouter adapter and the fallback rules here.
"""

import hashlib
import logging

from app.modules.generation.test_mode import TestModeGenerator
from app.modules.generation.types import CandidateItem, GenerationResult
from app.modules.notes.service import PageText

logger = logging.getLogger(__name__)

MAX_ITEMS = 15
TEST_MODE_PROMPT_VERSION = "test-mode-1"


def seed_for(pages: list[PageText]) -> str:
    """sha256 of the NFC notes text (AD-7). Pages are already NFC-normalised."""
    text = "\n".join(page.text for page in pages)
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _structurally_valid(item: CandidateItem) -> bool:
    """Minimal check until the full checker arrives in Story 2.2 (FR-10):
    exactly three options and exactly one marked correct."""
    return len(item.options) == 3 and item.correct_index in (0, 1, 2)


def make_items(pages: list[PageText], lang: str, seed: str) -> GenerationResult:
    """Candidates from test mode, kept if structurally valid, at most 15."""
    candidates = TestModeGenerator(seed).generate(pages, lang)
    items = [item for item in candidates if _structurally_valid(item)][:MAX_ITEMS]
    return GenerationResult(
        items=items, cause="no_key", model=None, prompt_version=TEST_MODE_PROMPT_VERSION
    )
