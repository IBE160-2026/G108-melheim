"""Record the OpenRouter fixtures once (Story 4.1, NFR-3). Not part of the tests.

Run from the project root, with the key read from `.env` into the environment without
printing it:

    set -a; . ./.env; set +a; cd backend && uv run python scripts/record_openrouter.py

It sends the first five paragraphs of each sample note file (Bokmål, Nynorsk, English)
through the real adapter, one call per file, and saves the raw answer to
`tests/fixtures/openrouter/<lang>.json` together with the notes text it sent. Only the
answer body is saved: no request headers, so the key can never end up in a fixture. It stops
at the first failed call instead of retrying.
"""

import json
import sys
from pathlib import Path

import httpx

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.core.settings import Settings  # noqa: E402
from app.modules.generation.openrouter import OpenRouterGenerator  # noqa: E402
from app.modules.notes.service import PageText  # noqa: E402

FIXTURES = ROOT / "tests" / "fixtures" / "openrouter"
SAMPLES = ROOT.parent / "sample-notes"
FILES = {"nb": "notat-nb.txt", "nn": "notat-nn.txt", "en": "notat-en.txt"}
PARAGRAPHS = 5  # the title and four paragraphs, about 220 words: a tiny, cheap input


class RecordingTransport(httpx.BaseTransport):
    """Passes the request on and keeps the status and body of the answer."""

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
    settings = Settings()
    if not settings.openrouter_api_key.get_secret_value():
        print("No OPENROUTER_API_KEY in the environment.")
        return 1
    FIXTURES.mkdir(parents=True, exist_ok=True)
    for lang, name in FILES.items():
        text = (SAMPLES / name).read_text(encoding="utf-8").replace("\r\n", "\n")
        notes = "\n\n".join(text.split("\n\n")[:PARAGRAPHS]).strip()
        transport = RecordingTransport()
        generator = OpenRouterGenerator(
            settings.openrouter_api_key, settings.openrouter_model, transport
        )
        try:
            generator.generate([PageText(None, notes)], lang)
        except Exception as error:  # record what happened, then stop
            print(f"{lang}: stopped, {type(error).__name__}: {error} (status {transport.status})")
            return 1  # never save a fixture from an answer the adapter could not use
        saved = {
            "model": settings.openrouter_model,
            "lang": lang,
            "source": name,
            "notes": notes,
            "status": transport.status,
            "response": json.loads(transport.body),
        }
        path = FIXTURES / f"{lang}.json"
        path.write_text(json.dumps(saved, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{lang}: saved {path.name} (status {transport.status})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
