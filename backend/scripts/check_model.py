"""Check the chosen OpenRouter model once and make the 30-item review material (Story 4.3).

Not part of the tests. Run from `backend/`, with the key read from `.env` into the
environment without printing it and never written on the command line:

    set -a; . ../.env; set +a; uv run python scripts/check_model.py

It refuses to run when the review material already exists, so a filled-in sheet is never
overwritten; pass `--overwrite` to replace it on purpose.

It sends each complete sample note (Bokmål, Nynorsk, English) through the real adapter and
the shared checker, one call per file, and stops at the first failed call without retrying.
For each file it prints items returned, items dropped by the checker, language kept, cost
and response time. It then writes the review material (the items and their quotes, never a
key, a header or the raw answer) to `.docs/testing/ai-review-items.json` and the sheet a
person fills in to `.docs/testing/ai-items-review-sheet.md`. It never fills in a result.
"""

import json
import re
import sys
import time
from pathlib import Path

import httpx

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.core.settings import Settings  # noqa: E402
from app.modules.generation import checker  # noqa: E402
from app.modules.generation.openrouter import PROMPT_VERSION, OpenRouterGenerator  # noqa: E402
from app.modules.generation.service import seed_for  # noqa: E402
from app.modules.notes.service import PageText, normalize_text  # noqa: E402

REPO = ROOT.parent
SAMPLES = REPO / "sample-notes"
TESTING = REPO / ".docs" / "testing"
FILES = {"nb": "notat-nb.txt", "nn": "notat-nn.txt", "en": "notat-en.txt"}

# Words that mark a language. Rough on purpose: the person reviewing makes the real call
# (NFR-5, check 4); this only gives a first number for the model check.
MARKERS = {
    "nb": {"ikke", "hva", "hvilken", "hvilket", "hvilke", "hvor", "ble", "også", "hvem", "hvordan"},
    "nn": {"ikkje", "kva", "kvar", "kven", "korleis", "vart", "dei", "frå", "òg", "kvifor"},
    "en": {"the", "which", "what", "is", "was", "of", "and", "who", "how", "in"},
}


def language_kept(lang: str, text: str) -> bool:
    """True when the expected language's marker words are at least as many as any other's
    and there is at least one."""
    words = re.findall(r"\w+", text.lower())
    counts = {code: sum(word in markers for word in words) for code, markers in MARKERS.items()}
    return counts[lang] > 0 and counts[lang] >= max(counts.values())


def escape_cell(text: str) -> str:
    return text.replace("|", "\\|").replace("\n", " ").strip()


def render_sheet(data: dict) -> str:
    """The review sheet: one table per file, every result cell empty."""
    lines = [
        "# AI items: manual review sheet (Story 4.3, NFR-5, SM-3)",
        "",
        f"Model `{data['model']}`, prompt `{data['prompt_version']}`, made {data['date']}. "
        f"{data['total']} items from the three sample notes. Each item passed the shared "
        "checker, so its quote stands in the notes. Claude made the sheet and has **not** judged "
        "any item on your behalf: every result cell is empty.",
        "",
        "For each item, fill the five NFR-5 checks with `ok` or a short note (`x` = fails):",
        "",
        "1. **Answer right**: the option marked `*` is what the notes say.",
        "2. **One option right**: the other two options are clearly wrong according to the notes.",
        "3. **Quote supports it**: the quote shows the answer. The checker does not test this "
        "(it only tests that the quote is in the notes), so look for a wrong answer next to a real "
        "quote.",
        "4. **Language**: question and options are in the language of the notes (nb, nn or en).",
        "5. **Item rules (FR-10)**: one fact, precise question, short answer, plausible options of "
        "the same kind, no all/none of the above, no trick, absolute or negative question.",
        "",
        "Then write **Verdict**: `correct` (all five ok), `incorrect` (check 1, 2, 4 or 5 fails) "
        "or "
        "`answer-not-in-quote` (the answer is right but the quote does not show it). Add a "
        "comment when something is odd. The column «Answer in quote» is only a machine hint (the "
        "correct answer text occurs in the quote); it is not a result. When done, count the share "
        "of `correct` (target at least 80 % of the items, SM-3), fill in the row in "
        "`.docs/testing/manual-test-log.md` and write the date and your name at the bottom.",
        "",
    ]
    number = 0
    for file in data["files"]:
        lines += [
            f"## {file['source']} ({file['lang']}, {len(file['items'])} items)",
            "",
            "| # | Question | Options (* = correct) | Quote | Answer in quote | 1 Answer right "
            "| 2 One right | 3 Quote supports | 4 Language | 5 FR-10 rules | Verdict | Comment |",
            "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
        ]
        for item in file["items"]:
            number += 1
            options = "; ".join(
                ("*" if index == item["correct_index"] else "") + escape_cell(option)
                for index, option in enumerate(item["options"])
            )
            hint = "yes" if item["answer_in_quote"] else "no"
            lines.append(
                f"| {number} | {escape_cell(item['question'])} | {options} | "
                f"{escape_cell(item['quote'])} | {hint} | | | | | | | |"
            )
        lines.append("")
    lines += ["Reviewed by: ______________  Date: ______________", ""]
    return "\n".join(lines)


class RecordingTransport(httpx.BaseTransport):
    """Passes the request on and keeps the status and the answer body in memory only."""

    def __init__(self) -> None:
        self.inner = httpx.HTTPTransport()
        self.status = 0
        self.body = b""

    def handle_request(self, request: httpx.Request) -> httpx.Response:
        response = self.inner.handle_request(request)
        self.status = response.status_code
        self.body = response.read()
        return httpx.Response(
            self.status, content=self.body, headers={"content-type": "application/json"}
        )


def main() -> int:
    outputs = [TESTING / "ai-review-items.json", TESTING / "ai-items-review-sheet.md"]
    if any(path.exists() for path in outputs) and "--overwrite" not in sys.argv[1:]:
        # A rerun would replace a sheet a person may have filled in, and cost money again.
        print("The review material already exists. Pass --overwrite to replace it.")
        return 1
    settings = Settings()
    if not settings.openrouter_api_key.get_secret_value().strip():
        print("No OPENROUTER_API_KEY in the environment.")
        return 1
    files: list[dict] = []
    for lang, name in FILES.items():
        text = normalize_text((SAMPLES / name).read_text(encoding="utf-8"))
        pages = [PageText(None, text)]
        transport = RecordingTransport()
        generator = OpenRouterGenerator(
            settings.openrouter_api_key, settings.openrouter_model, transport
        )
        started = time.monotonic()
        try:
            candidates = generator.generate(pages, lang)
        except Exception as error:  # stop at the first failure, no retry
            # Only the class name and the status: an error text could carry request details.
            print(f"{lang}: stopped, {type(error).__name__} (status {transport.status})")
            return 1
        seconds = time.monotonic() - started
        items = checker.check(candidates, pages, seed_for(pages))
        answer = json.loads(transport.body)
        usage = (answer.get("usage") if isinstance(answer, dict) else None) or {}
        cost = usage.get("cost") or 0
        rows = []
        for item in items:
            answer = item.options[item.correct_index]
            rows.append(
                {
                    "question": item.question,
                    "options": item.options,
                    "correct_index": item.correct_index,
                    "quote": item.quote,
                    "answer_in_quote": answer.lower() in item.quote.lower(),
                    "language_ok": language_kept(lang, " ".join([item.question, *item.options])),
                }
            )
        kept = sum(row["language_ok"] for row in rows)
        print(
            f"{lang}: {len(candidates)} returned, {len(candidates) - len(items)} dropped by "
            f"the checker, {len(items)} kept, language kept {kept}/{len(rows)}, "
            f"cost ${cost:.6f}, {seconds:.1f} s"
        )
        files.append(
            {
                "lang": lang,
                "source": name,
                "returned": len(candidates),
                "dropped": len(candidates) - len(items),
                "language_kept": kept,
                "cost_usd": cost,
                "seconds": round(seconds, 1),
                "items": rows,
            }
        )
    data = {
        "model": settings.openrouter_model,
        "prompt_version": PROMPT_VERSION,
        "date": time.strftime("%Y-%m-%d"),
        "total": sum(len(file["items"]) for file in files),
        "files": files,
    }
    TESTING.mkdir(parents=True, exist_ok=True)
    (TESTING / "ai-review-items.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    (TESTING / "ai-items-review-sheet.md").write_text(render_sheet(data), encoding="utf-8")
    print(f"Saved {data['total']} items for the review.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
