"""`make_items`: the one place that turns notes into saved-ready items (AD-6).

Story 2.1 always uses test mode, even if a key is set; Story 4.1 adds the
OpenRouter adapter and the fallback rules here.
"""

import hashlib
import logging

from app.modules.generation import checker
from app.modules.generation.test_mode import TestModeGenerator
from app.modules.generation.types import GenerationResult
from app.modules.notes.service import PageText

logger = logging.getLogger(__name__)

TEST_MODE_PROMPT_VERSION = "test-mode-2"


def seed_for(pages: list[PageText]) -> str:
    """sha256 of the NFC notes text (AD-7). Pages are already NFC-normalised."""
    text = "\n".join(page.text for page in pages)
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def make_items(pages: list[PageText], lang: str, seed: str) -> GenerationResult:
    """Candidates from test mode, every one passed through the shared checker (FR-17)."""
    candidates = TestModeGenerator(seed).generate(pages, lang)
    items = checker.check(candidates, pages, seed)
    return GenerationResult(
        items=items, cause="no_key", model=None, prompt_version=TEST_MODE_PROMPT_VERSION
    )
