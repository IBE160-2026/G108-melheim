"""The OpenRouter adapter: asks a model for candidate items (FR-16, AD-6, AD-8).

A thin sync `httpx.Client`. It sends only the prompt, the notes text and the output
language, never the file, the username or the set name. It is the only code that reads
the API key; the key goes in one request header and is never logged or returned.

The adapter only produces candidates, or raises `GeneratorFailure`. Quotes, page numbers
and option order are decided by the shared checker, never here (AD-6). One call makes one
request within the time it is given; the retry, the 90-second total and the cause per
error are decided by `make_items` (Story 4.2, AD-8, AD-9).
"""

import json
import logging
import math
from concurrent.futures import ThreadPoolExecutor
from concurrent.futures import TimeoutError as FutureTimeout
from importlib import resources
from typing import Any

import httpx
from pydantic import SecretStr

from app.core import clock
from app.modules.generation.types import CandidateItem, GeneratorFailure
from app.modules.notes.service import PageText

logger = logging.getLogger(__name__)

API_URL = "https://openrouter.ai/api/v1/chat/completions"
PROMPT_VERSION = "v1"
TIMEOUT_SECONDS = 90.0  # the total for the whole job, retry included (AD-8)
CONNECT_TIMEOUT_SECONDS = 10.0
MAX_ANSWER_BYTES = 2_000_000  # an answer is a few kB; this stops a runaway body

# Request constants (AD-8). They are code, not settings, so no setting can loosen privacy.
MAX_TOKENS = 8000
REASONING = {"effort": "low"}
PROVIDER = {"require_parameters": True, "zdr": True, "data_collection": "deny"}
LANGUAGE_NAMES = {"nb": "Norwegian Bokmål", "nn": "Norwegian Nynorsk", "en": "English"}

RESPONSE_FORMAT: dict[str, Any] = {
    "type": "json_schema",
    "json_schema": {
        "name": "study_items",
        "strict": True,
        "schema": {
            "type": "object",
            "properties": {
                "items": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "question": {"type": "string"},
                            "correct_answer": {"type": "string"},
                            "wrong_options": {"type": "array", "items": {"type": "string"}},
                            "quote": {"type": "string"},
                        },
                        "required": ["question", "correct_answer", "wrong_options", "quote"],
                        "additionalProperties": False,
                    },
                }
            },
            "required": ["items"],
            "additionalProperties": False,
        },
    },
}


def load_prompt() -> str:
    return (
        resources.files("app.modules.generation.prompts")
        .joinpath(f"{PROMPT_VERSION}.md")
        .read_text(encoding="utf-8")
    )


def notes_text(pages: list[PageText]) -> str:
    """The notes as the model reads them. PDF pages get a marker line so a quote stays on
    one page; pasted text (page_no None) is sent as it is."""
    if all(page.page_no is None for page in pages):
        return "\n\n".join(page.text for page in pages)
    return "\n\n".join(f"=== Page {page.page_no} ===\n{page.text}" for page in pages)


def build_body(pages: list[PageText], lang: str, model: str) -> dict[str, Any]:
    """The request body: the fixed prompt, the notes and the language, nothing else."""
    user = f"Output language: {LANGUAGE_NAMES[lang]} ({lang}).\n\nNotes:\n\n{notes_text(pages)}"
    return {
        "model": model,
        "messages": [
            {"role": "system", "content": load_prompt()},
            {"role": "user", "content": user},
        ],
        "response_format": RESPONSE_FORMAT,
        "provider": PROVIDER,
        "reasoning": REASONING,
        "max_tokens": MAX_TOKENS,
    }


class OpenRouterGenerator:
    """The `Generator` port for OpenRouter."""

    def __init__(
        self, api_key: SecretStr, model: str, transport: httpx.BaseTransport | None = None
    ) -> None:
        self._key = api_key
        self.model = model
        self._transport = transport

    def generate(
        self, pages: list[PageText], lang: str, time_left: float = TIMEOUT_SECONDS
    ) -> list[CandidateItem]:
        """One request that must finish within `time_left` seconds in total (AD-8)."""
        body = build_body(pages, lang, self.model)
        # httpx only limits each phase, so a server that stalls between chunks could keep the
        # call open for twice `time_left`. The wall-clock wait here makes it a true total; the
        # worker thread then ends by itself at its own httpx timeout.
        pool = ThreadPoolExecutor(max_workers=1)
        try:
            data = pool.submit(self._post, body, time_left).result(timeout=time_left)
        except FutureTimeout:
            raise GeneratorFailure("timeout", "total time used") from None
        finally:
            pool.shutdown(wait=False)
        return parse_answer(data)

    def _post(self, body: dict[str, Any], time_left: float) -> dict[str, Any]:
        headers = {"Authorization": f"Bearer {self._key.get_secret_value().strip()}"}
        deadline = clock.monotonic() + time_left
        # httpx applies a timeout to each phase; the deadline check while the body arrives
        # makes `time_left` a total even when the answer trickles in.
        timeout = httpx.Timeout(time_left, connect=min(CONNECT_TIMEOUT_SECONDS, time_left))
        chunks: list[bytes] = []
        try:
            with httpx.Client(timeout=timeout, transport=self._transport) as client:
                with client.stream("POST", API_URL, json=body, headers=headers) as response:
                    if response.status_code != 200:
                        raise GeneratorFailure(
                            "http",
                            f"status {response.status_code}",
                            status=response.status_code,
                            retry_after=_retry_after(response.headers.get("retry-after")),
                        )
                    size = 0
                    for chunk in response.iter_bytes():
                        chunks.append(chunk)
                        size += len(chunk)
                        if clock.monotonic() > deadline:
                            raise GeneratorFailure("timeout", "total time used")
                        if size > MAX_ANSWER_BYTES:
                            raise GeneratorFailure("unusable", "answer too large")
                    if clock.monotonic() > deadline:
                        raise GeneratorFailure("timeout", "total time used")
        except httpx.TimeoutException:
            raise GeneratorFailure("timeout") from None
        except (httpx.DecodingError, httpx.TooManyRedirects) as error:
            raise GeneratorFailure("unusable", type(error).__name__) from None
        except httpx.HTTPError as error:
            # Only the class name: some messages carry the request URL or headers.
            raise GeneratorFailure("network", type(error).__name__) from None
        try:
            data = json.loads(b"".join(chunks))
        except ValueError:
            raise GeneratorFailure("unusable", "answer is not JSON") from None
        if not isinstance(data, dict):
            raise GeneratorFailure("unusable", "answer is not an object")
        usage = data.get("usage")
        if isinstance(usage, dict):
            logger.info(
                "OpenRouter usage: prompt_tokens=%s completion_tokens=%s",
                usage.get("prompt_tokens"),
                usage.get("completion_tokens"),
            )
        return data


def _retry_after(value: str | None) -> float | None:
    """`Retry-After` as seconds. A date, a negative number or rubbish counts as absent."""
    try:
        seconds = float(value) if value is not None else None
    except ValueError:
        return None
    if seconds is None or not math.isfinite(seconds) or seconds < 0:
        return None
    return seconds


def parse_answer(data: dict[str, Any]) -> list[CandidateItem]:
    """The candidates in a 200 answer. A broken answer as a whole raises `unusable`; one
    malformed item is skipped, so one bad item never costs the others (FR-17)."""
    if data.get("error"):
        raise GeneratorFailure("unusable", "error object inside a 200 answer")
    choices = data.get("choices")
    if not isinstance(choices, list) or not choices or not isinstance(choices[0], dict):
        raise GeneratorFailure("unusable", "no choices")
    choice = choices[0]
    if choice.get("error"):
        raise GeneratorFailure("unusable", "error object inside a choice")
    if choice.get("finish_reason") == "length":
        raise GeneratorFailure("unusable", "answer cut off")
    message = choice.get("message")
    if not isinstance(message, dict):
        raise GeneratorFailure("unusable", "no message")
    if message.get("refusal"):
        raise GeneratorFailure("unusable", "refusal")
    content = message.get("content")
    if not isinstance(content, str) or not content.strip():
        raise GeneratorFailure("unusable", "empty answer")
    try:
        payload = json.loads(content)
    except ValueError:
        raise GeneratorFailure("unusable", "content is not JSON") from None
    raw_items = payload.get("items") if isinstance(payload, dict) else None
    if not isinstance(raw_items, list):
        raise GeneratorFailure("unusable", "no items list")
    candidates = (_candidate(raw) for raw in raw_items)
    return [candidate for candidate in candidates if candidate is not None]


def _candidate(raw: object) -> CandidateItem | None:
    """One item from the answer. The correct answer goes first; the checker shuffles."""
    if not isinstance(raw, dict):
        return None
    question, correct, quote = raw.get("question"), raw.get("correct_answer"), raw.get("quote")
    wrong = raw.get("wrong_options")
    if not all(isinstance(value, str) for value in (question, correct, quote)):
        return None
    if not isinstance(wrong, list) or len(wrong) != 2:
        return None
    if not all(isinstance(option, str) for option in wrong):
        return None
    return CandidateItem(
        question=question,  # type: ignore[arg-type]
        options=[correct, *wrong],  # type: ignore[list-item]
        correct_index=0,
        quote=quote,  # type: ignore[arg-type]
    )
