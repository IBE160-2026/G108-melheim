"""The OpenRouter adapter: asks a model for candidate items (FR-16, AD-6, AD-8).

A thin sync `httpx.Client`. It sends only the prompt, the notes text and the output
language, never the file, the username or the set name. It is the only code that reads
the API key; the key goes in one request header and is never logged or returned.

The adapter only produces candidates, or raises `GeneratorFailure`. Quotes, page numbers
and option order are decided by the shared checker, never here (AD-6). Retries, the
90-second total and the exact cause per error belong to Story 4.2; here one request is
made with a 90-second timeout and every failure is a `GeneratorFailure`.
"""

import json
import logging
from importlib import resources
from typing import Any

import httpx
from pydantic import SecretStr

from app.modules.generation.types import CandidateItem, GeneratorFailure
from app.modules.notes.service import PageText

logger = logging.getLogger(__name__)

API_URL = "https://openrouter.ai/api/v1/chat/completions"
PROMPT_VERSION = "v1"
TIMEOUT_SECONDS = 90.0
CONNECT_TIMEOUT_SECONDS = 10.0
# httpx applies a timeout to each phase, not to the whole call. The 90 s total (AD-8) is
# Story 4.2's; here one phase may take at most 90 s and connecting at most 10 s.
TIMEOUT = httpx.Timeout(TIMEOUT_SECONDS, connect=CONNECT_TIMEOUT_SECONDS)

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

    def generate(self, pages: list[PageText], lang: str) -> list[CandidateItem]:
        data = self._post(build_body(pages, lang, self.model))
        return parse_answer(data)

    def _post(self, body: dict[str, Any]) -> dict[str, Any]:
        headers = {"Authorization": f"Bearer {self._key.get_secret_value().strip()}"}
        try:
            with httpx.Client(timeout=TIMEOUT, transport=self._transport) as client:
                response = client.post(API_URL, json=body, headers=headers)
        except httpx.TimeoutException:
            raise GeneratorFailure("timeout") from None
        except httpx.HTTPError as error:
            # Only the class name: some messages carry the request URL or headers.
            raise GeneratorFailure("network", type(error).__name__) from None
        if response.status_code != 200:
            raise GeneratorFailure("http", f"status {response.status_code}")
        try:
            data = response.json()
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
