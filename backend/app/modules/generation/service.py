"""`make_items`: the one place that turns notes into saved-ready items (AD-6).

Without settings (or without a key) the items come from test mode. With a key the
OpenRouter adapter is tried first (Story 4.1). If it fails, one retry may follow, and then
the set is made in test mode with the cause that says why (Story 4.2, AD-8, AD-9).
"""

import hashlib
import logging

import httpx

from app.core import clock
from app.core.settings import Settings
from app.modules.generation import checker
from app.modules.generation.openrouter import PROMPT_VERSION, TIMEOUT_SECONDS, OpenRouterGenerator
from app.modules.generation.test_mode import TestModeGenerator
from app.modules.generation.types import Cause, GenerationResult, GeneratorFailure
from app.modules.notes.service import PageText

logger = logging.getLogger(__name__)

TEST_MODE_PROMPT_VERSION = "test-mode-2"

# The retry needs at least this many seconds of the 90 left (AD-8).
MIN_SECONDS_FOR_RETRY = 10.0
# HTTP statuses that may pass by themselves: try once more (AD-8).
RETRYABLE_STATUSES = {408, 429}
MAX_TOTAL_SECONDS = TIMEOUT_SECONDS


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
        outcome = _ai_items(pages, lang, seed, settings, transport)
        if isinstance(outcome, GenerationResult):
            return outcome
        fallback = _test_mode_items(pages, lang, seed)
        return GenerationResult(
            items=fallback.items,
            cause=outcome,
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


def cause_of(failure: Exception) -> Cause:
    """The cause a failed AI call gives the test-mode set (AD-9)."""
    if not isinstance(failure, GeneratorFailure):
        return "no_usable_items"  # a bug on our side is not the AI's fault; still a fallback
    if failure.kind == "timeout" or failure.kind == "network":
        return "timeout"
    if failure.kind == "http":
        status = failure.status or 0
        if status in RETRYABLE_STATUSES or status >= 500:
            return "timeout"
        if 400 <= status < 500:  # 401, 402 and every other 4xx: the service said no
            return "ai_refused"
    return "no_usable_items"


def is_retryable(failure: Exception) -> bool:
    """A time-out, a lost connection, 408, 429 or 5xx may pass by itself (AD-8)."""
    return isinstance(failure, GeneratorFailure) and cause_of(failure) == "timeout"


def _ai_items(
    pages: list[PageText],
    lang: str,
    seed: str,
    settings: Settings,
    transport: httpx.BaseTransport | None,
) -> GenerationResult | Cause:
    """The checked AI items, or the cause to fall back with. One try, and one retry (with the
    backup model if set) when the first failed in a way that may pass and 10 s remain of the
    90 s total. Logs time, cause, model and prompt version, never the notes text or the key."""
    started = clock.monotonic()
    deadline = started + MAX_TOTAL_SECONDS
    model = settings.openrouter_model
    backup = settings.openrouter_backup_model.strip()
    failure: Exception = GeneratorFailure("unusable")  # replaced by the first failure
    for attempt in (1, 2):
        generator = OpenRouterGenerator(settings.openrouter_api_key, model, transport)
        try:
            candidates = generator.generate(pages, lang, max(deadline - clock.monotonic(), 0.1))
            items = checker.check(candidates, pages, seed)
        except Exception as error:
            failure = error
        else:
            logger.info(
                "AI generation with model %s, prompt %s in %.1f s: %d candidates, %d passed the"
                " checker; cause %s",
                model,
                PROMPT_VERSION,
                clock.monotonic() - started,
                len(candidates),
                len(items),
                "ai" if items else "no_usable_items",
            )
            if items:
                return GenerationResult(
                    items=items, cause="ai", model=model, prompt_version=PROMPT_VERSION
                )
            return "no_usable_items"
        if attempt == 1 and is_retryable(failure) and _wait_for_retry(failure, deadline):
            logger.warning(
                "AI generation failed (%s) with model %s; retrying once with %s",
                _reason(failure),
                model,
                backup or "the same model",
            )
            model = backup or model
            continue
        break
    cause = cause_of(failure)
    # Only the reason is logged: no traceback (it could hold the request) and no notes text.
    logger.warning(
        "AI generation failed (%s) with model %s, prompt %s after %.1f s; using test mode,"
        " cause %s",
        _reason(failure),
        model,
        PROMPT_VERSION,
        clock.monotonic() - started,
        cause,
    )
    return cause


def _reason(failure: Exception) -> str:
    return str(failure) if isinstance(failure, GeneratorFailure) else type(failure).__name__


def _wait_for_retry(failure: Exception, deadline: float) -> bool:
    """True when the retry may go ahead, after waiting out `Retry-After`. At least 10 s must
    remain once the wait is over; a wait longer than the time left means no retry (AD-8)."""
    wait = failure.retry_after if isinstance(failure, GeneratorFailure) else None
    wait = wait or 0.0
    if deadline - clock.monotonic() - wait < MIN_SECONDS_FOR_RETRY:
        return False
    if wait:
        clock.sleep(wait)
    return True
