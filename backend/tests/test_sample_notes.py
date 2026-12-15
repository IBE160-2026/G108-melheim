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
from app.modules.notes.service import PageText, normalize_text
from tests.conftest import REPO_ROOT

SAMPLES = [("notat-nb.txt", "nb"), ("notat-nn.txt", "nn"), ("notat-en.txt", "en")]
GOLDEN = Path(__file__).parent / "golden"


def load(name: str) -> list[PageText]:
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


@pytest.mark.parametrize("name, lang", SAMPLES)
def test_fr13_sample_notes_have_at_least_800_words_of_running_text(name: str, lang: str) -> None:
    assert len(load(name)[0].text.split()) >= 800


@pytest.mark.parametrize("name, lang", SAMPLES)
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
    golden_file = GOLDEN / f"{Path(name).stem}.json"
    actual = as_golden(name, lang)
    if os.environ.get("UPDATE_GOLDEN") == "1":
        golden_file.write_text(
            json.dumps(actual, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
    assert json.loads(golden_file.read_text(encoding="utf-8")) == actual
