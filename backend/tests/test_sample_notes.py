"""Story 2.2: test mode over the sample notes (FR-13, NFR-4, OQ-5) and the golden files.

The golden files in `tests/golden/` hold the saved expected test-mode output for each sample
note. A person reads them once (see `.docs/testing/test-mode-golden-review.md`); after that
they are the acceptance test. To rewrite them after a deliberate rule change, run with
`UPDATE_GOLDEN=1` and read the changed items again.
"""

import json
import os
import re
from pathlib import Path

import pytest

from app.modules.generation.service import TEST_MODE_PROMPT_VERSION, make_items, seed_for
from app.modules.notes.service import PageText, check_pdf, normalize_text
from tests.conftest import REPO_ROOT

TEXT_SAMPLES = [("notat-nb.txt", "nb"), ("notat-nn.txt", "nn"), ("notat-en.txt", "en")]
PDF_SAMPLES = [("notat-nb.pdf", "nb"), ("notat-nn.pdf", "nn"), ("notat-en.pdf", "en")]
SAMPLES = TEXT_SAMPLES + PDF_SAMPLES
GOLDEN = Path(__file__).parent / "golden"


def load(name: str) -> list[PageText]:
    if name.endswith(".pdf"):
        data = (REPO_ROOT / "sample-notes" / name).read_bytes()
        return check_pdf("", name, data).pages
    text = normalize_text((REPO_ROOT / "sample-notes" / name).read_text(encoding="utf-8"))
    return [PageText(page_no=None, text=text)]


def as_golden(name: str, lang: str) -> dict:
    pages = load(name)
    result = make_items(pages, lang, seed_for(pages))
    return {
        "file": name,
        "lang": lang,
        "seed": seed_for(pages),
        "prompt_version": result.prompt_version,
        "items": [
            {
                "question": item.question,
                "options": item.options,
                "correct_index": item.correct_index,
                "quote": item.quote,
                "page_no": item.page_no,
            }
            for item in result.items
        ],
    }


@pytest.mark.parametrize("name, lang", TEXT_SAMPLES)
def test_fr13_sample_notes_have_at_least_800_words_of_running_text(name: str, lang: str) -> None:
    assert len(load(name)[0].text.split()) >= 800


@pytest.mark.parametrize("name, lang", TEXT_SAMPLES)
def test_fr13_each_sample_gives_at_least_10_items_that_pass_the_checker(
    name: str, lang: str
) -> None:
    pages = load(name)
    result = make_items(pages, lang, seed_for(pages))
    assert len(result.items) >= 10
    assert result.prompt_version == TEST_MODE_PROMPT_VERSION
    for item in result.items:
        assert item.quote in pages[0].text  # the stored quote is the original text
        assert len(set(item.options)) == 3
        answer = item.options[item.correct_index]
        assert "_____" in item.question
        assert not re.search(rf"(?<!\w){re.escape(answer)}(?!\w)", item.question)
        assert item.page_no is None  # pasted text is one page (FR-11)


@pytest.mark.parametrize("name, lang", SAMPLES)
def test_nfr4_test_mode_output_equals_the_golden_file(name: str, lang: str) -> None:
    stem = Path(name).stem
    golden_file = GOLDEN / (f"{stem}-pdf.json" if name.endswith(".pdf") else f"{stem}.json")
    actual = as_golden(name, lang)
    if os.environ.get("UPDATE_GOLDEN") == "1":
        golden_file.write_text(
            json.dumps(actual, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
    assert json.loads(golden_file.read_text(encoding="utf-8")) == actual


@pytest.mark.parametrize("name, lang", SAMPLES)
def test_sm4_every_sample_quote_is_found_on_the_page_it_names(name: str, lang: str) -> None:
    """Every saved item's quote is in the text of the page the item names (SM-4, FR-11)."""
    pages = load(name)
    by_number = {page.page_no: page.text for page in pages}
    result = make_items(pages, lang, seed_for(pages))
    assert result.items
    for item in result.items:
        assert item.quote in by_number[item.page_no]
