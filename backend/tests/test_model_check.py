"""Story 4.3: the recorded fixtures, the model check script and the review material.

No test calls OpenRouter. They check files in the repository: that every recorded answer comes
from the model in `.env.example` (FR-16), that the 30-item review material is real (every quote
stands in the sample notes) and that no key ends up in it (NFR-6).
"""

import importlib.util
import json
import re
from pathlib import Path

import pytest

from app.modules.generation.quotes import find_quote
from tests.conftest import REPO_ROOT
from tests.test_system import _env_example_values

FIXTURES = Path(__file__).parent / "fixtures" / "openrouter"
TESTING = REPO_ROOT / ".docs" / "testing"
SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "check_model.py"
KEY_SHAPE = re.compile(r"sk-or-v1-[0-9a-fA-F]{8,}")


def load_script():
    spec = importlib.util.spec_from_file_location("check_model", SCRIPT)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def review_data() -> dict:
    return json.loads((TESTING / "ai-review-items.json").read_text(encoding="utf-8"))


def test_fr16_every_recorded_fixture_names_the_model_in_env_example() -> None:
    model = _env_example_values()["OPENROUTER_MODEL"]
    files = sorted(FIXTURES.glob("*.json"))
    assert {file.stem for file in files} == {"nb", "nn", "en"}
    for file in files:
        saved = json.loads(file.read_text(encoding="utf-8"))
        assert saved["model"] == model, f"{file.name} was recorded with another model"
        assert saved["response"]["model"] == model  # what the provider says it ran, must be there


def test_nfr6_no_key_in_fixtures_or_review_material() -> None:
    files = [*FIXTURES.glob("*.json"), *TESTING.glob("ai-*")]
    assert len(files) >= 5
    for file in files:
        assert not KEY_SHAPE.search(file.read_text(encoding="utf-8")), file.name


def test_nfr5_the_review_material_has_at_least_30_items_with_quotes_in_the_notes() -> None:
    data = review_data()
    assert data["model"] == _env_example_values()["OPENROUTER_MODEL"]
    items = [(file, item) for file in data["files"] for item in file["items"]]
    assert len(items) == data["total"] >= 30
    assert {file["lang"] for file in data["files"]} == {"nb", "nn", "en"}
    for file, item in items:
        notes = (REPO_ROOT / "sample-notes" / file["source"]).read_text(encoding="utf-8")
        assert find_quote(item["quote"], notes, False), item["question"]
        assert len(item["options"]) == 3 and 0 <= item["correct_index"] < 3
        assert len(item["quote"].split()) <= 40


def test_nfr5_the_review_sheet_has_a_row_per_item_with_all_result_columns() -> None:
    """Shape only, so it keeps passing after a person has filled in the results."""
    data = review_data()
    sheet = (TESTING / "ai-items-review-sheet.md").read_text(encoding="utf-8")
    rows = [line for line in sheet.splitlines() if re.match(r"\| \d+ \|", line)]
    assert len(rows) == data["total"]
    for row in rows:
        assert len(re.findall(r"(?<!\\)\|", row)) == 13, row  # 12 cells


def test_nfr4_each_sample_note_has_key_points() -> None:
    text = (REPO_ROOT / "sample-notes" / "key-points.md").read_text(encoding="utf-8")
    for name in ("notat-nb.txt", "notat-nn.txt", "notat-en.txt"):
        section = text.split(f"## {name}")[1].split("\n## ")[0]
        assert len([line for line in section.splitlines() if line.startswith("- ")]) >= 8


@pytest.mark.parametrize(
    ("lang", "text", "expected"),
    [
        ("nb", "Hva betyr elektrifisering? At fossile kilder ikke brukes", True),
        ("nn", "Kva skjedde med sildebestanden? Dei vart ikkje fanga", True),
        ("en", "Which year was the web invented? In 1989", True),
        ("nb", "Which year was the web invented? In 1989", False),
        ("nn", "Hva betyr det? Det er ikke så mye", False),
        ("en", "1911", False),  # no marker word: not counted as kept
    ],
)
def test_fr16_language_guess_of_the_check_script(lang: str, text: str, expected: bool) -> None:
    assert load_script().language_kept(lang, text) is expected


def test_nfr5_render_sheet_escapes_pipes_and_marks_the_correct_option() -> None:
    script = load_script()
    data = {
        "model": "m/x",
        "prompt_version": "v1",
        "date": "2026-12-16",
        "total": 1,
        "files": [
            {
                "lang": "nb",
                "source": "notat-nb.txt",
                "items": [
                    {
                        "question": "A | B?",
                        "options": ["x", "y", "z"],
                        "correct_index": 1,
                        "quote": "q",
                        "answer_in_quote": False,
                    }
                ],
            }
        ],
    }
    sheet = script.render_sheet(data)
    assert "A \\| B?" in sheet and "x; *y; z" in sheet
    row = next(line for line in sheet.splitlines() if line.startswith("| 1 |"))
    assert row.endswith("| no | | | | | | | |")  # a fresh sheet has every result cell empty


def test_nfr6_the_check_script_stops_without_a_key(monkeypatch, capsys) -> None:
    monkeypatch.setenv("OPENROUTER_API_KEY", "")
    monkeypatch.setattr("sys.argv", ["check_model.py", "--overwrite"])
    assert load_script().main() == 1
    assert "No OPENROUTER_API_KEY" in capsys.readouterr().out


def test_nfr6_the_check_script_will_not_overwrite_an_existing_review(monkeypatch, capsys) -> None:
    monkeypatch.setenv("OPENROUTER_API_KEY", "x")  # never used: it stops before any call
    monkeypatch.setattr("sys.argv", ["check_model.py"])
    script = load_script()
    script.TESTING = TESTING  # the mounted folder in the test container
    assert script.main() == 1
    assert "already exists" in capsys.readouterr().out
