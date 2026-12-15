"""Shapes passed through the generator port (AD-6)."""

from dataclasses import dataclass
from typing import Literal, Protocol

from app.modules.notes.service import PageText

MAX_ITEMS = 15

Cause = Literal["ai", "no_key", "ai_refused", "timeout", "no_usable_items", "sample"]


@dataclass(frozen=True)
class CandidateItem:
    """A question a generator proposes. Options are in the order to be saved."""

    question: str
    options: list[str]
    correct_index: int
    quote: str
    page_no: int | None = None


@dataclass(frozen=True)
class GenerationResult:
    items: list[CandidateItem]
    cause: Cause
    model: str | None = None
    prompt_version: str | None = None


class Generator(Protocol):
    """The port: an adapter only produces candidates (AD-6)."""

    def generate(self, pages: list[PageText], lang: str) -> list[CandidateItem]: ...
