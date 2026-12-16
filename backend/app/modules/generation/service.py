"""`make_items`: the one place that turns notes into saved-ready items (AD-6).

Without settings (or without a key) the items come from test mode. With a key the
OpenRouter adapter is tried first (Story 4.1). Any adapter failure, or no item passing the
checker, falls back to test mode with cause `no_usable_items`; Story 4.2 adds the other
causes, the retry and the 90-second total.
"""

import hashlib
import logging

import httpx

from app.core import clock
from app.core.settings import Settings
from app.modules.generation import checker
from app.modules.generation.openrouter import PROMPT_VERSION, OpenRouterGenerator
from app.modules.generation.test_mode import TestModeGenerator
from app.modules.generation.types import GenerationResult, GeneratorFailure
from app.modules.notes.service import PageText

logger = logging.getLogger(__name__)

TEST_MODE_PROMPT_VERSION = "test-mode-2"


def has_key(settings: Settings) -> bool:
    return bool(settings.openrouter_api_key.get_secret_value().strip())


def ai_mode_on(settings: Settings) -> bool:
    """AI mode is on exactly when a key is set (AD-13)."""
    return has_key(settings)


def seed_for(pages: list[PageText]) -> str:
    """sha256 of the NFC notes text (AD-7). Pages are already NFC-normalised."""
    text = "\n".join(page.text for page in pages)
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def make_items(
    pages: list[PageText],
    lang: str,
    seed: str,
    settings: Settings | None = None,
    transport: httpx.BaseTransport | None = None,
) -> GenerationResult:
    """Items from the AI when `settings` has a key, else from test mode; every candidate
    passes the shared checker (FR-17). `transport` lets tests replace the network.

    The dry run on add notes calls this without settings, so it never makes a paid call.
    """
    if settings is not None and ai_mode_on(settings):
        result = _ai_items(pages, lang, seed, settings, transport)
        if result is not None:
            return result
        fallback = _test_mode_items(pages, lang, seed)
        return GenerationResult(
            items=fallback.items,
            cause="no_usable_items",
            model=None,
            prompt_version=TEST_MODE_PROMPT_VERSION,
        )
    return _test_mode_items(pages, lang, seed)


def _test_mode_items(pages: list[PageText], lang: str, seed: str) -> GenerationResult:
    candidates = TestModeGenerator(seed).generate(pages, lang)
    items = checker.check(candidates, pages, seed)
    return GenerationResult(
        items=items, cause="no_key", model=None, prompt_version=TEST_MODE_PROMPT_VERSION
    )


def _ai_items(
    pages: list[PageText],
    lang: str,
    seed: str,
    settings: Settings,
    transport: httpx.BaseTransport | None,
) -> GenerationResult | None:
    """The checked AI items, or None when the AI failed or nothing passed (the caller then
    falls back). Logs time, model and outcome, never the notes text or the key."""
    model = settings.openrouter_model
    generator = OpenRouterGenerator(settings.openrouter_api_key, model, transport)
    started = clock.monotonic()
    try:
        candidates = generator.generate(pages, lang)
        items = checker.check(candidates, pages, seed)
    except Exception as failure:
        # A GeneratorFailure is the expected case. Any other error in the adapter must not
        # leave the set in `making` either, so it falls back the same way. Only the reason
        # is logged: no traceback (it could hold the request) and no notes text.
        reason = failure if isinstance(failure, GeneratorFailure) else type(failure).__name__
        logger.warning(
            "AI generation failed (%s) with model %s after %.1f s; using test mode",
            reason,
            model,
            clock.monotonic() - started,
        )
        return None
    logger.info(
        "AI generation with model %s, prompt %s in %.1f s: %d candidates, %d passed the checker;"
        " cause %s",
        model,
        PROMPT_VERSION,
        clock.monotonic() - started,
        len(candidates),
        len(items),
        "ai" if items else "no_usable_items",
    )
    if not items:
        return None
    return GenerationResult(items=items, cause="ai", model=model, prompt_version=PROMPT_VERSION)
