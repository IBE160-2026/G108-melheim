"""Story 2.1: paste text, get a study set in test mode (FR-4, 6, 7, 10, 12, 19, NFR-7)."""

import re

import pytest
from fastapi.testclient import TestClient

from app.modules.generation.service import make_items, seed_for
from app.modules.notes.service import PageText

NB = (
    "Mitokondriene lager energi i cellen. Cellekjernen inneholder arvestoffet til organismen. "
    "Ribosomene bygger proteiner av aminosyrer. Kloroplastene fanger sollys i plantecellene. "
    "Cellemembranen kontrollerer hva som slipper inn og ut."
)
NN = (
    "Mitokondria lagar energi i cella. Cellekjernen inneheld arvestoffet til organismen. "
    "Ribosoma byggjer proteinar av aminosyrer. Kloroplastane fangar sollys i plantecellene. "
    "Cellemembranen kontrollerer kva som slepp inn og ut."
)
EN = (
    "Mitochondria produce energy inside the cell. The nucleus contains the genetic material. "
    "Ribosomes build proteins from amino acids. Chloroplasts capture sunlight in plant cells. "
    "The membrane controls what enters and leaves."
)


def create(client: TestClient, text: str = NB, name: str = "", lang: str = "nb"):
    return client.post("/api/study-sets", json={"name": name, "lang": lang, "text": text})


def pages(text: str) -> list[PageText]:
    return [PageText(None, text)]


def test_fr19_same_notes_give_the_same_items_order_and_options() -> None:
    first = make_items(pages(NB), "nb", seed_for(pages(NB)))
    second = make_items(pages(NB), "nb", seed_for(pages(NB)))
    assert first.items and first.items == second.items
    assert first.cause == "no_key"


def test_fr19_other_notes_give_other_seed() -> None:
    assert seed_for(pages(NB)) != seed_for(pages(NN))


def test_fr10_each_item_has_three_options_one_correct_and_a_quote_from_the_notes() -> None:
    result = make_items(pages(NB), "nb", seed_for(pages(NB)))
    for item in result.items:
        assert len(item.options) == 3 and len(set(item.options)) == 3
        assert 0 <= item.correct_index < 3
        assert item.quote in NB
        assert item.options[item.correct_index] in item.quote
        assert item.options[item.correct_index] not in item.question.split()
        assert "_____" in item.question


def test_fr10_minimal_check_drops_broken_candidates_and_keeps_at_most_15(monkeypatch) -> None:
    from app.modules.generation import service
    from app.modules.generation.types import CandidateItem

    good = CandidateItem("Q _____", ["a", "b", "c"], 1, "Q a")
    bad_count = CandidateItem("Q _____", ["a", "b"], 0, "Q a")
    bad_index = CandidateItem("Q _____", ["a", "b", "c"], 3, "Q a")

    class Fake:
        def __init__(self, seed: str) -> None: ...

        def generate(self, pages, lang):
            return [bad_count, bad_index] + [good] * 20

    monkeypatch.setattr(service, "TestModeGenerator", Fake)
    result = service.make_items(pages("x"), "nb", "seed")
    assert result.items == [good] * 15


def test_fr10_no_usable_sentence_gives_no_items_and_saves_nothing(client, two_students) -> None:
    response = create(two_students.a.client, "stikkord en to tre")
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "no_items"


@pytest.mark.parametrize("lang, text", [("nb", NB), ("nn", NN), ("en", EN)])
def test_fr12_items_are_sentences_from_the_notes_in_their_language(
    two_students, lang: str, text: str
) -> None:
    client = two_students.a.client
    created = create(client, text, lang=lang)
    assert created.status_code == 201, created.text
    detail = client.get(f"/api/study-sets/{created.json()['id']}").json()
    assert detail["lang"] == lang
    assert detail["item_count"] >= 3
    assert all(item["quote"] in text for item in detail["items"])
    assert detail["cause"] == "no_key"


def test_fr6_pasted_text_is_one_page_and_the_set_is_saved(two_students) -> None:
    client = two_students.a.client
    set_id = create(client).json()["id"]
    detail = client.get(f"/api/study-sets/{set_id}").json()
    assert detail["items"][0]["page_no"] is None
    assert [item["position"] for item in detail["items"]] == list(range(detail["item_count"]))


def test_fr6_empty_and_spaces_only_text_is_refused(two_students) -> None:
    for text in ("", "   \n\t "):
        response = create(two_students.a.client, text)
        assert response.status_code == 422
        assert response.json()["error"] == {"code": "text_empty", "field": "text", "params": None}


def words(n: int) -> str:
    return " ".join(["Ord"] * n)


def test_fr6_word_limit_15000_is_ok_and_15001_is_refused(two_students) -> None:
    client = two_students.a.client
    # 15 000 words of one sentence: valid input, and the generator has no usable sentence,
    # so the answer is `no_items`, which is past the word check.
    at_limit = create(client, words(15_000))
    assert at_limit.json()["error"]["code"] == "no_items"
    over = create(client, words(15_001))
    assert over.status_code == 422
    assert over.json()["error"] == {
        "code": "text_too_long",
        "field": "text",
        "params": {"n": 15001},
    }


def test_fr7_name_limit_80_is_ok_and_81_is_refused(two_students) -> None:
    client = two_students.a.client
    assert create(client, name="a" * 80).status_code == 201
    over = create(client, name="a" * 81)
    assert over.status_code == 422
    assert over.json()["error"] == {"code": "name_too_long", "field": "name", "params": None}


def test_fr7_name_is_trimmed_before_counting(two_students) -> None:
    assert create(two_students.a.client, name="  " + "a" * 80 + "  ").status_code == 201


def test_fr7_empty_or_spaces_name_becomes_the_first_five_words(two_students) -> None:
    client = two_students.a.client
    for name in ("", "    "):
        set_id = create(client, NB, name=name).json()["id"]
        assert client.get(f"/api/study-sets/{set_id}").json()["name"] == (
            "Mitokondriene lager energi i cellen."
        )


def test_fr7_default_name_is_cut_to_80_characters(two_students) -> None:
    long_word = "x" * 60
    text = f"{long_word} {long_word} tre fire fem. Denne setningen gir også kort her og nå."
    set_id = create(two_students.a.client, text).json()["id"]
    name = two_students.a.client.get(f"/api/study-sets/{set_id}").json()["name"]
    assert len(name) <= 80 and name.startswith("x" * 60)


def test_fr7_name_check_comes_before_text_check(two_students) -> None:
    response = create(two_students.a.client, "", name="a" * 81)
    assert response.json()["error"]["code"] == "name_too_long"


def test_fr6_unknown_language_is_invalid_input(two_students) -> None:
    response = create(two_students.a.client, NB, lang="de")
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_input"


def test_nfr7_script_tags_are_stored_and_returned_as_plain_text(two_students) -> None:
    client = two_students.a.client
    text = NB + " <script>alert(1)</script> Dette skriptet er bare tekst i notatene dine."
    set_id = create(client, text, name="<b>Navn</b>").json()["id"]
    detail = client.get(f"/api/study-sets/{set_id}").json()
    assert detail["name"] == "<b>Navn</b>"
    quotes = " ".join(item["quote"] for item in detail["items"])
    assert "<script>alert(1)</script>" in quotes  # kept as typed, never altered
    assert all(item["quote"] in text for item in detail["items"])


def test_fr4_student_b_gets_not_found_for_as_set(two_students) -> None:
    set_id = create(two_students.a.client).json()["id"]
    own = two_students.a.client.get(f"/api/study-sets/{set_id}")
    other = two_students.b.client.get(f"/api/study-sets/{set_id}")
    missing = two_students.b.client.get("/api/study-sets/00000000-0000-4000-8000-000000000000")
    assert own.status_code == 200
    assert other.status_code == missing.status_code == 404
    assert other.json() == missing.json()
    assert other.json()["error"]["code"] == "not_found"


def test_fr4_a_malformed_id_is_also_not_found(two_students) -> None:
    response = two_students.a.client.get("/api/study-sets/not-a-uuid")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "not_found"


def test_fr4_set_belongs_to_its_creator_only_in_the_database(two_students, db_session) -> None:
    from sqlalchemy import select

    from app.modules.study_sets import repo
    from app.modules.study_sets.models import StudySet

    set_id = create(two_students.a.client).json()["id"]
    row = db_session.scalar(select(StudySet))
    assert row is not None and str(row.id) == set_id
    assert repo.get_set(db_session, row.owner_id, row.id) is not None
    other_owner = two_students.b.client.get("/api/me").json()["id"]
    import uuid

    assert repo.get_set(db_session, uuid.UUID(other_owner), row.id) is None
    assert repo.items_of(db_session, uuid.UUID(other_owner), row.id) == []


def test_fr4_routes_need_a_session(client) -> None:
    assert client.post("/api/study-sets", json={"text": NB}).status_code == 401
    assert client.get("/api/study-sets/00000000-0000-4000-8000-000000000000").status_code == 401


def test_ad3_deleting_a_set_cascades_to_pages_and_items(two_students, db_session) -> None:
    from sqlalchemy import func, select

    from app.modules.notes.models import NotePage
    from app.modules.study_sets.models import Item, StudySet

    create(two_students.a.client)
    assert db_session.scalar(select(func.count(NotePage.id))) == 1
    assert db_session.scalar(select(func.count(Item.id))) >= 1
    db_session.delete(db_session.scalar(select(StudySet)))
    db_session.commit()
    assert db_session.scalar(select(func.count(NotePage.id))) == 0
    assert db_session.scalar(select(func.count(Item.id))) == 0


def test_fr13_a_key_does_not_change_test_mode(two_students, monkeypatch) -> None:
    from app.core.settings import get_settings

    monkeypatch.setenv("OPENROUTER_API_KEY", "sk-or-v1-fake")
    get_settings.cache_clear()
    response = create(two_students.a.client)
    assert response.status_code == 201
    set_id = response.json()["id"]
    assert two_students.a.client.get(f"/api/study-sets/{set_id}").json()["cause"] == "no_key"


def test_nfr11_nul_and_lone_surrogate_never_give_a_server_error(two_students) -> None:
    client = two_students.a.client
    # Raw JSON, because the test client itself cannot encode a lone surrogate.
    for escaped in ("\\u0000", "\\ud800"):
        body = f'{{"name": "a{escaped}b", "lang": "nb", "text": "{NB} {escaped}"}}'
        response = client.post(
            "/api/study-sets", content=body, headers={"Content-Type": "application/json"}
        )
        assert response.status_code == 201, response.text
        detail = client.get(f"/api/study-sets/{response.json()['id']}").json()
        assert detail["name"] == "ab"


def test_fr7_name_is_counted_in_code_points_before_normalisation(two_students) -> None:
    # 81 code points as typed: «a» + combining ring (2 code points) x 40 + one more.
    decomposed = "a\u030a" * 40 + "x"
    assert len(decomposed) == 81
    response = create(two_students.a.client, name=decomposed)
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "name_too_long"


def test_fr19_every_occurrence_of_the_answer_is_blanked_and_hyphens_do_not_split() -> None:
    text = "Bruk e-post og vanlig post hver dag. Du kan sende post og lese post på nettet."
    result = make_items(pages(text), "nb", seed_for(pages(text)))
    for item in result.items:
        answer = item.options[item.correct_index]
        assert not re.search(rf"(?<![\w-]){re.escape(answer)}(?![\w-])", item.question)
        assert "e-_____" not in item.question


def test_fr10_the_answer_is_never_the_first_word_even_when_repeated() -> None:
    text = "Celler deler seg. Celler lager energi og celler dør også. Proteiner bygger celler."
    result = make_items(pages(text), "nb", seed_for(pages(text)))
    for item in result.items:
        assert not item.question.startswith("_____")


def test_fr19_a_very_long_sentence_is_skipped_and_big_notes_finish_fast() -> None:
    import time

    long_sentence = " ".join(f"ord{i}" for i in range(60)) + "."
    assert make_items(pages(long_sentence), "nb", "s").items == []

    def word(i: int) -> str:
        return "".join(chr(97 + (i // 26**k) % 26) for k in range(4)) + "e"

    big = " ".join(
        f"Dette {word(3 * i)} gjelder {word(3 * i + 1)} og {word(3 * i + 2)} i faget."
        for i in range(1900)
    )
    started = time.perf_counter()
    result = make_items(pages(big), "nb", seed_for(pages(big)))
    assert len(result.items) == 15
    assert time.perf_counter() - started < 5


def test_fr6_lang_is_saved_and_post_needs_a_session(client, two_students, db_session) -> None:
    from sqlalchemy import select

    from app.modules.study_sets.models import StudySet

    create(two_students.a.client, NN, lang="nn")
    assert db_session.scalar(select(StudySet.lang)) == "nn"
    assert client.post("/api/study-sets", json={"text": NB}).status_code == 401
