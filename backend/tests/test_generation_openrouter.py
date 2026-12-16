"""Story 4.1: AI mode through the same checker (FR-8, FR-12, FR-13, FR-16, FR-17, FR-20,
NFR-2, NFR-3, NFR-6, AD-6, AD-8, AD-9). No test calls OpenRouter: a fake transport replays
the answers recorded once with the real adapter, or hand-written broken ones."""

import json
import logging
import uuid
from pathlib import Path

import httpx
import pytest
from pydantic import SecretStr
from sqlalchemy import Engine

from app.core.settings import Settings, get_settings
from app.modules.generation import openrouter
from app.modules.generation import service as generation
from app.modules.generation.openrouter import (
    MAX_TOKENS,
    OpenRouterGenerator,
    build_body,
    parse_answer,
)
from app.modules.generation.types import GeneratorFailure
from app.modules.notes.service import PageText
from app.modules.study_sets import service
from app.modules.study_sets.models import StudySet
from tests.test_study_sets import NB
from tests.test_study_sets_background import factory_for, post

FIXTURES = Path(__file__).parent / "fixtures" / "openrouter"
FAKE_KEY = "sk-or-v1-" + "0" * 64  # not a real key: only checks that nothing leaks
SETTINGS = Settings(openrouter_api_key=FAKE_KEY, openrouter_model="test/model")


def recorded(lang: str) -> dict:
    return json.loads((FIXTURES / f"{lang}.json").read_text(encoding="utf-8"))


class Replay(httpx.BaseTransport):
    """Answers every request with a fixed status and body, and keeps the requests."""

    def __init__(self, body: object, status: int = 200) -> None:
        self.body = body
        self.status = status
        self.requests: list[httpx.Request] = []

    def handle_request(self, request: httpx.Request) -> httpx.Response:
        self.requests.append(request)
        if isinstance(self.body, bytes):
            return httpx.Response(self.status, content=self.body)
        return httpx.Response(self.status, json=self.body)


def answer(content: str | None, finish: str = "stop", **message) -> dict:
    """A chat completion in the real response format, with `content` as the model's text."""
    return {
        "id": "gen-test",
        "model": "test/model",
        "choices": [
            {
                "finish_reason": finish,
                "message": {"role": "assistant", "content": content, **message},
            }
        ],
        "usage": {"prompt_tokens": 10, "completion_tokens": 10},
    }


def items_answer(*items: dict) -> dict:
    return answer(json.dumps({"items": list(items)}))


QUOTE = "Vannkraft stod for om lag 88 prosent av den norske kraftproduksjonen i 2023."
PAGES = [PageText(None, f"Innledning. {QUOTE} Slutt.")]


def good_item(**changes) -> dict:
    item = {
        "question": "Hvor stor andel av kraftproduksjonen var vannkraft?",
        "correct_answer": "88 prosent",
        "wrong_options": ["52 prosent", "71 prosent"],
        "quote": QUOTE,
    }
    return item | changes


def run(body: object, status: int = 200, pages=PAGES, lang: str = "nb"):
    transport = Replay(body, status)
    result = generation.make_items(pages, lang, "seed", SETTINGS, transport)
    return result, transport


# --- the recorded answers -------------------------------------------------------------


@pytest.mark.parametrize("lang", ["nb", "nn", "en"])
def test_fr16_fr17_recorded_answer_passes_the_checker_with_cause_ai(lang: str) -> None:
    fixture = recorded(lang)
    pages = [PageText(None, fixture["notes"])]
    result, transport = run(fixture["response"], pages=pages, lang=lang)
    assert result.cause == "ai"
    assert result.model == "test/model" and result.prompt_version == "v1"
    assert len(result.items) >= 10
    assert len(transport.requests) == 1
    for item in result.items:
        assert len(item.options) == 3 and len(set(item.options)) == 3
        assert item.quote in fixture["notes"]  # the original text span (FR-11)
        assert len(item.quote.split()) <= 40
        assert item.page_no is None  # pasted text; never a page number from the AI
    # The same notes and seed give the same order every time (AD-7).
    again, _ = run(fixture["response"], pages=pages, lang=lang)
    assert [i.options for i in again.items] == [i.options for i in result.items]


def test_fr17_the_ai_page_numbers_are_never_used() -> None:
    pages = [PageText(1, "Første side uten noe."), PageText(2, f"Her står det. {QUOTE}")]
    item = good_item() | {"page_no": 1, "page": 1}
    result, _ = run(items_answer(item), pages=pages)
    assert [i.page_no for i in result.items] == [2]


# --- the request ----------------------------------------------------------------------


def test_fr16_nfr6_ad8_request_constants_and_what_is_sent() -> None:
    _, transport = run(items_answer(good_item()))
    request = transport.requests[0]
    body = json.loads(request.content)
    assert str(request.url) == "https://openrouter.ai/api/v1/chat/completions"
    assert body["model"] == "test/model"
    assert body["response_format"]["type"] == "json_schema"
    assert body["response_format"]["json_schema"]["strict"] is True
    assert body["provider"] == {"require_parameters": True, "zdr": True, "data_collection": "deny"}
    assert body["reasoning"] == {"effort": "low"}
    assert body["max_tokens"] == MAX_TOKENS == 8000
    # Nothing else is sent: no user field, no username, no set name.
    assert set(body) == {
        "model",
        "messages",
        "response_format",
        "provider",
        "reasoning",
        "max_tokens",
    }
    system, user = body["messages"]
    assert system["content"] == openrouter.load_prompt()
    assert "Norwegian Bokmål" in user["content"] and "Innledning" in user["content"]


def test_fr16_the_key_is_only_in_the_authorization_header() -> None:
    _, transport = run(items_answer(good_item()))
    request = transport.requests[0]
    assert request.headers["authorization"] == f"Bearer {FAKE_KEY}"
    assert FAKE_KEY not in request.content.decode()


def test_fr10_the_prompt_file_holds_the_item_rules() -> None:
    prompt = openrouter.load_prompt()
    for rule in ("up to 15 items", "exactly two wrong", "40", "no page", "all of the above"):
        assert rule.lower() in prompt.lower()


def test_fr12_the_language_is_sent_as_the_output_language() -> None:
    for lang, name in (("nb", "Bokmål"), ("nn", "Nynorsk"), ("en", "English")):
        body = build_body(PAGES, lang, "m")
        assert name in body["messages"][1]["content"]


def test_fr11_pdf_pages_are_marked_so_a_quote_stays_on_one_page() -> None:
    body = build_body([PageText(1, "Aaa."), PageText(2, "Bbb.")], "nb", "m")
    assert "=== Page 2 ===" in body["messages"][1]["content"]


# --- broken answers (FR-17) -----------------------------------------------------------

BROKEN = {
    "invalid_json": answer("{not json"),
    "not_an_object_with_items": answer(json.dumps(["a", "b"])),
    "missing_fields": items_answer({"question": "Hva?", "correct_answer": "x"}),
    "wrong_number_of_options": items_answer(good_item(wrong_options=["a", "b", "c"])),
    "one_wrong_option": items_answer(good_item(wrong_options=["a"])),
    "two_correct_options": items_answer(good_item(wrong_options=["88 prosent", "71 prosent"])),
    "quote_not_in_the_notes": items_answer(good_item(quote="Dette står ikke i notatene.")),
    "empty_answer": answer(""),
    "no_content": answer(None),
    "error_inside_a_normal_answer": {"error": {"code": 502, "message": "upstream"}},
    "error_inside_a_choice": answer("x") | {"choices": [{"error": {"message": "x"}}]},
    "refusal": answer(None, refusal="I cannot help with that."),
    "cut_off": answer('{"items": [', finish="length"),
    "no_choices": {"choices": []},
}


@pytest.mark.parametrize("name", list(BROKEN))
def test_fr17_broken_answer_gives_zero_ai_items_and_falls_back(name: str) -> None:
    # The adapter and the checker together give zero items (or the adapter refuses) ...
    try:
        candidates = parse_answer(BROKEN[name])
    except GeneratorFailure:
        candidates = []
    from app.modules.generation import checker

    assert checker.check(candidates, PAGES, "seed") == []
    # ... so the set is made in test mode, never a crash.
    result, _ = run(BROKEN[name], pages=PAGES)
    # Zero items from the AI, no crash, and the fallback is labelled (Story 4.1: one cause).
    assert result.cause == "no_usable_items"
    assert result.model is None


def test_fr17_a_quote_spanning_two_pages_is_dropped() -> None:
    pages = [PageText(1, "Vannkraft stod for om lag 88 prosent"), PageText(2, "av kraften i 2023.")]
    spanning = good_item(quote="Vannkraft stod for om lag 88 prosent av kraften i 2023.")
    candidates = parse_answer(items_answer(spanning))
    assert len(candidates) == 1  # the adapter passes it on; only the checker judges quotes
    result, _ = run(items_answer(spanning), pages=pages)
    assert result.cause == "no_usable_items"


def test_fr17_one_bad_item_does_not_cost_the_good_ones() -> None:
    bad = good_item(quote="Ikke i notatene.", question="Annet spørsmål?")
    result, _ = run(items_answer(bad, good_item()))
    assert result.cause == "ai" and len(result.items) == 1


def test_fr17_the_checker_drops_an_ai_item_with_a_repeated_question() -> None:
    result, _ = run(items_answer(good_item(), good_item()))
    assert len(result.items) == 1


@pytest.mark.parametrize("status", [400, 401, 402, 404, 408, 429, 500, 503])
def test_fr18_an_error_status_falls_back_to_test_mode_in_this_story(status: int) -> None:
    result, transport = run({"error": {"message": "no"}}, status=status, pages=[PageText(None, NB)])
    assert result.cause == "no_usable_items" and result.items  # test-mode items
    assert len(transport.requests) == 1  # no retry yet (Story 4.2)


def test_fr18_a_network_error_or_timeout_falls_back() -> None:
    class Boom(httpx.BaseTransport):
        def __init__(self, error: Exception) -> None:
            self.error = error

        def handle_request(self, request):
            raise self.error

    for error in (httpx.ConnectError("down"), httpx.ReadTimeout("slow"), RuntimeError("bug")):
        result = generation.make_items([PageText(None, NB)], "nb", "s", SETTINGS, Boom(error))
        assert result.cause == "no_usable_items" and result.items


def test_ad6_the_adapter_raises_generator_failure_with_a_kind() -> None:
    generator = OpenRouterGenerator(SecretStr(FAKE_KEY), "m", Replay({}, 401))
    with pytest.raises(GeneratorFailure) as failure:
        generator.generate(PAGES, "nb")
    assert failure.value.kind == "http"
    with pytest.raises(GeneratorFailure) as failure:
        OpenRouterGenerator(SecretStr(FAKE_KEY), "m", Replay(b"<html>")).generate(PAGES, "nb")
    assert failure.value.kind == "unusable"


# --- mode, key and logs ---------------------------------------------------------------


def test_nfr2_without_a_key_the_ai_is_never_called() -> None:
    transport = Replay(items_answer(good_item()))
    result = generation.make_items([PageText(None, NB)], "nb", "s", Settings(), transport)
    assert result.cause == "no_key" and transport.requests == []


def test_nfr6_the_key_never_appears_in_logs_or_responses(
    app, two_students, caplog: pytest.LogCaptureFixture, monkeypatch: pytest.MonkeyPatch
) -> None:
    caplog.set_level(logging.DEBUG)
    app.dependency_overrides[get_settings] = lambda: SETTINGS
    real = generation.make_items
    for body, status in ((items_answer(good_item()), 200), ({"error": "x"}, 401)):
        transport = Replay(body, status)
        monkeypatch.setattr(
            generation, "make_items", lambda p, lg, s, st=None, tr=transport: real(p, lg, s, st, tr)
        )
        client = two_students.a.client
        created = post(client, key=f"k{status}")
        set_id = created.json()["id"]
        for response in (
            created,
            client.get(f"/api/study-sets/{set_id}/status"),
            client.get(f"/api/study-sets/{set_id}"),
            client.get("/api/mode"),
        ):
            assert FAKE_KEY not in response.text
    assert FAKE_KEY not in caplog.text
    assert "sk-or-" not in caplog.text
    assert NB[:40] not in caplog.text  # the notes text is not logged either (FR-18)


# --- the set (AD-3, AD-9, FR-20) ------------------------------------------------------


def make_set(client, engine: Engine, monkeypatch, app, body, status=200) -> str:
    app.dependency_overrides[get_settings] = lambda: SETTINGS
    transport = Replay(body, status)
    real = generation.make_items
    monkeypatch.setattr(
        generation, "make_items", lambda p, lg, s, st=None: real(p, lg, s, st, transport)
    )
    return post(client, key=str(uuid.uuid4()), text=QUOTE + " " + NB).json()["id"]


def test_ad3_fr16_the_set_stores_its_model_and_prompt_version(
    app, two_students, engine, monkeypatch
) -> None:
    client = two_students.a.client
    set_id = make_set(client, engine, monkeypatch, app, items_answer(good_item()))
    detail = client.get(f"/api/study-sets/{set_id}").json()
    assert detail["cause"] == "ai" and detail["item_count"] == 1
    with factory_for(engine)() as db:
        row = db.get(StudySet, uuid.UUID(set_id))
        assert (row.model, row.prompt_version) == ("test/model", "v1")


def test_ad9_a_failed_ai_job_makes_a_test_mode_set_not_a_stuck_one(
    app, two_students, engine, monkeypatch
) -> None:
    client = two_students.a.client
    set_id = make_set(client, engine, monkeypatch, app, {"error": "x"}, status=401)
    status = client.get(f"/api/study-sets/{set_id}/status").json()
    assert status["status"] == "ready" and status["ai_mode"] is True
    detail = client.get(f"/api/study-sets/{set_id}").json()
    assert detail["cause"] == "no_usable_items" and detail["item_count"] >= 3
    with factory_for(engine)() as db:
        row = db.get(StudySet, uuid.UUID(set_id))
        assert row.model is None and row.prompt_version == generation.TEST_MODE_PROMPT_VERSION


def test_ad5_the_dry_run_on_add_notes_makes_no_ai_call(
    app, two_students, engine, monkeypatch
) -> None:
    client = two_students.a.client
    app.dependency_overrides[get_settings] = lambda: SETTINGS
    transport = Replay(items_answer(good_item()))
    real = generation.make_items
    monkeypatch.setattr(
        generation, "make_items", lambda p, lg, s, st=None: real(p, lg, s, st, transport)
    )
    # Hold the job back: the request itself must not have called the AI.
    monkeypatch.setattr(service, "finish_set", lambda *args, **kwargs: None)
    assert post(client, key="dry").status_code == 202
    assert transport.requests == []


def test_fr20_an_ai_set_and_a_test_mode_set_have_the_same_shape(
    app, two_students, engine, monkeypatch
) -> None:
    client = two_students.a.client
    test_id = post(client, key="t").json()["id"]
    ai_id = make_set(client, engine, monkeypatch, app, items_answer(good_item()))
    test_set = client.get(f"/api/study-sets/{test_id}").json()
    ai_set = client.get(f"/api/study-sets/{ai_id}").json()
    assert set(test_set) == set(ai_set)
    assert set(test_set["items"][0]) == set(ai_set["items"][0])
    assert (test_set["cause"], ai_set["cause"]) == ("no_key", "ai")


def test_fr16_the_env_example_model_is_the_settings_default(monkeypatch) -> None:
    from tests.test_system import _env_example_values

    monkeypatch.delenv("OPENROUTER_MODEL", raising=False)
    default = Settings(_env_file=None).openrouter_model
    assert default == "openai/gpt-6-luna"
    assert _env_example_values()["OPENROUTER_MODEL"] == default


def test_ad8_the_request_has_a_90_second_phase_timeout_and_a_10_second_connect() -> None:
    seen = {}

    class Spy(Replay):
        def handle_request(self, request):
            seen.update(request.extensions["timeout"])
            return super().handle_request(request)

    generation.make_items(PAGES, "nb", "s", SETTINGS, Spy(items_answer(good_item())))
    assert seen["read"] == 90.0 and seen["connect"] == 10.0


def test_fr16_a_checker_crash_still_falls_back_instead_of_hanging_the_set(monkeypatch) -> None:
    real = generation.checker.check
    calls = []

    def boom_once(*args, **kwargs):
        calls.append(1)
        if len(calls) == 1:  # the AI candidates; the test-mode fallback then works
            raise RuntimeError("checker bug")
        return real(*args, **kwargs)

    monkeypatch.setattr(generation.checker, "check", boom_once)
    result = generation.make_items(
        [PageText(None, NB)], "nb", "s", SETTINGS, Replay(items_answer(good_item()))
    )
    assert result.cause == "no_usable_items" and result.items


def test_fr16_a_key_with_stray_whitespace_is_sent_trimmed() -> None:
    padded = Settings(openrouter_api_key=f" {FAKE_KEY}\n", openrouter_model="m")
    transport = Replay(items_answer(good_item()))
    generation.make_items(PAGES, "nb", "s", padded, transport)
    assert transport.requests[0].headers["authorization"] == f"Bearer {FAKE_KEY}"


def test_ad3_migration_0007_adds_nullable_model_and_prompt_version(tmp_path) -> None:
    from alembic import command
    from sqlalchemy import create_engine, inspect

    from tests.test_core import _alembic_config

    config = _alembic_config()
    url = f"sqlite+pysqlite:///{tmp_path / 'm.db'}"
    config.set_main_option("sqlalchemy.url", url)
    command.upgrade(config, "head")
    columns = {c["name"]: c for c in inspect(create_engine(url)).get_columns("study_sets")}
    assert columns["model"]["nullable"] and columns["prompt_version"]["nullable"]
