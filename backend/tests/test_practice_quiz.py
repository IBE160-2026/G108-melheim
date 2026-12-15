"""Story 3.3: quiz completions, server scoring, XP and the per-day cap (FR-4, FR-24, FR-29)."""

import uuid
from datetime import UTC, datetime

import pytest
from sqlalchemy import Engine, select
from sqlalchemy.orm import sessionmaker

from app.modules.practice.models import Completion
from app.modules.study_sets.models import Item
from tests.conftest import FakeClock, TwoStudents
from tests.test_practice_completions import completions, url
from tests.test_study_sets_background import insert_making, owner_id_of
from tests.test_study_sets_list_delete import make


def items_of(engine: Engine, set_id: str) -> list[Item]:
    with sessionmaker(bind=engine)() as db:
        return list(
            db.scalars(select(Item).where(Item.set_id == uuid.UUID(set_id)).order_by(Item.position))
        )


def answers(engine: Engine, set_id: str, right: int | None = None) -> list[dict]:
    """One answer per item; the first `right` are correct (all by default), the rest wrong."""
    items = items_of(engine, set_id)
    right = len(items) if right is None else right
    return [
        {
            "item_id": str(item.id),
            "picked_index": item.correct_index if i < right else (item.correct_index + 1) % 3,
        }
        for i, item in enumerate(items)
    ]


def quiz(attempt: str | None = None, given: list[dict] | None = None) -> dict:
    body: dict = {"attempt_id": attempt or str(uuid.uuid4()), "kind": "quiz"}
    if given is not None:
        body["answers"] = given
    return body


def test_fr24_quiz_is_scored_on_the_server_and_gives_ten_xp_per_right_answer(
    two_students: TwoStudents, engine: Engine, fake_clock: FakeClock
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    n = len(items_of(engine, set_id))
    response = client.post(url(set_id), json=quiz(given=answers(engine, set_id, right=3)))
    assert response.status_code == 200, response.text
    assert response.json() == {
        "kind": "quiz",
        "correct": 3,
        "total": n,
        "xp_earned": 30,
        "first_today": True,
    }
    (row,) = completions(engine)
    assert (row.kind, row.correct, row.xp, row.total) == ("quiz", 3, 30, n)
    assert row.oslo_day.isoformat() == "2026-12-15"


def test_fr24_all_wrong_gives_zero_xp_and_still_stores_the_quiz(
    two_students: TwoStudents, engine: Engine
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    response = client.post(url(set_id), json=quiz(given=answers(engine, set_id, right=0)))
    assert response.status_code == 200
    assert (response.json()["correct"], response.json()["xp_earned"]) == (0, 0)
    assert len(completions(engine)) == 1


def test_nfr7_score_and_xp_sent_by_the_browser_are_ignored(
    two_students: TwoStudents, engine: Engine
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    body = quiz(given=answers(engine, set_id, right=1))
    body.update({"correct": 99, "xp": 999, "xp_earned": 999, "total": 1})
    response = client.post(url(set_id), json=body)
    assert response.status_code == 200
    assert (response.json()["correct"], response.json()["xp_earned"]) == (1, 10)


def test_fr24_a_repeat_post_returns_the_stored_result_with_no_extra_xp(
    two_students: TwoStudents, engine: Engine, fake_clock: FakeClock
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    body = quiz(given=answers(engine, set_id, right=2))
    first = client.post(url(set_id), json=body)
    fake_clock.advance(60)
    # A repeat is answered from the stored row, even with different (or no) answers.
    again = client.post(url(set_id), json=quiz(body["attempt_id"], given=answers(engine, set_id)))
    third = client.post(url(set_id), json=quiz(body["attempt_id"]))
    assert again.json() == first.json() == third.json()
    assert len(completions(engine)) == 1
    assert client.get("/api/progress").json()["total_xp"] == 20


def test_fr24_a_retake_gives_xp_again(two_students: TwoStudents, engine: Engine) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    for _ in range(2):
        given = answers(engine, set_id, 2)
        assert client.post(url(set_id), json=quiz(given=given)).status_code == 200
    assert client.get("/api/progress").json()["total_xp"] == 40


def test_fr24_only_the_first_three_quizzes_of_a_set_per_day_earn_xp(
    two_students: TwoStudents, engine: Engine, fake_clock: FakeClock
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    other = make(client, "Annet")
    xp = []
    posts = []
    for _ in range(5):
        fake_clock.advance(60)
        body = quiz(given=answers(engine, set_id, 2))
        posts.append(body)
        xp.append(client.post(url(set_id), json=body).json()["xp_earned"])
    assert xp == [20, 20, 20, 0, 0]
    # The fourth keeps its score.
    rows = completions(engine)
    assert [r.correct for r in rows] == [2] * 5
    # A repeat of the 4th and of the 1st returns the same XP as before.
    assert client.post(url(set_id), json=posts[3]).json()["xp_earned"] == 0
    assert client.post(url(set_id), json=posts[0]).json()["xp_earned"] == 20
    # Another set has its own count.
    assert (
        client.post(url(other), json=quiz(given=answers(engine, other, 2))).json()["xp_earned"]
        == 20
    )
    assert client.get("/api/progress").json()["total_xp"] == 80
    # The next Oslo day starts again.
    fake_clock.set(datetime(2026, 12, 16, 12, 0, tzinfo=UTC))
    assert (
        client.post(url(set_id), json=quiz(given=answers(engine, set_id, 2))).json()["xp_earned"]
        == 20
    )


def test_fr24_the_cap_ignores_rounds_and_other_students(
    two_students: TwoStudents, engine: Engine, fake_clock: FakeClock
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    for _ in range(3):
        fake_clock.advance(60)
        body = {"attempt_id": str(uuid.uuid4()), "kind": "round"}
        assert client.post(url(set_id), json=body).status_code == 200
    assert (
        client.post(url(set_id), json=quiz(given=answers(engine, set_id, 1))).json()["xp_earned"]
        == 10
    )


def test_fr29_a_deleted_set_does_not_count_as_the_same_set_for_the_cap(
    two_students: TwoStudents, engine: Engine, fake_clock: FakeClock
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    for _ in range(3):
        fake_clock.advance(60)
        client.post(url(set_id), json=quiz(given=answers(engine, set_id, 1)))
    assert client.delete(f"/api/study-sets/{set_id}").status_code == 204
    assert all(r.set_id is None for r in completions(engine))
    # The same text again is a new set, with its own count.
    again = make(client, "Biologi igjen")
    fake_clock.advance(60)
    assert (
        client.post(url(again), json=quiz(given=answers(engine, again, 1))).json()["xp_earned"]
        == 10
    )
    assert client.get("/api/progress").json()["total_xp"] == 40


def mismatch(client, set_id: str, given: list[dict] | None, engine: Engine) -> None:
    response = client.post(url(set_id), json=quiz(given=given))
    assert response.status_code == 400, response.text
    assert response.json()["error"]["code"] == "answers_mismatch"
    assert completions(engine) == []


def test_fr24_answers_mismatch_missing_extra_duplicate_unknown_or_out_of_range(
    two_students: TwoStudents, engine: Engine
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    good = answers(engine, set_id)
    mismatch(client, set_id, None, engine)
    mismatch(client, set_id, [], engine)
    mismatch(client, set_id, good[:-1], engine)
    mismatch(client, set_id, good + [{"item_id": str(uuid.uuid4()), "picked_index": 0}], engine)
    mismatch(client, set_id, good + [good[0]], engine)
    mismatch(client, set_id, [good[0]] * len(good), engine)
    mismatch(client, set_id, [{**good[0], "item_id": str(uuid.uuid4())}] + good[1:], engine)
    mismatch(client, set_id, [{**good[0], "item_id": "ikke-en-id"}] + good[1:], engine)
    for bad in (3, -1, 99):
        mismatch(client, set_id, [{**good[0], "picked_index": bad}] + good[1:], engine)


def test_fr24_items_of_another_set_are_a_mismatch(
    two_students: TwoStudents, engine: Engine
) -> None:
    client = two_students.a.client
    one = make(client, "En")
    two = make(client, "To")
    mismatch(client, one, answers(engine, two), engine)


def test_fr24_a_round_ignores_answers(two_students: TwoStudents, engine: Engine) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    body = {
        "attempt_id": str(uuid.uuid4()),
        "kind": "round",
        "answers": [{"item_id": "x", "picked_index": 9}],
    }
    response = client.post(url(set_id), json=body)
    assert response.status_code == 200
    assert (response.json()["correct"], response.json()["xp_earned"]) == (0, 0)


def test_fr4_quiz_on_another_students_set_and_making_set(
    two_students: TwoStudents, engine: Engine
) -> None:
    set_id = make(two_students.a.client, "A sitt")
    given = answers(engine, set_id)
    other = two_students.b.client.post(url(set_id), json=quiz(given=given))
    assert other.status_code == 404
    assert other.json()["error"]["code"] == "not_found"
    making = insert_making(engine, owner_id_of(engine, "student_a"))
    response = two_students.a.client.post(url(str(making)), json=quiz(given=given))
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "set_not_ready"
    assert completions(engine) == []


def test_fr4_a_retry_after_the_set_was_deleted_returns_the_stored_quiz_result(
    two_students: TwoStudents, engine: Engine
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    body = quiz(given=answers(engine, set_id, 2))
    first = client.post(url(set_id), json=body)
    client.delete(f"/api/study-sets/{set_id}")
    again = client.post(url(set_id), json=body)
    assert again.status_code == 200
    assert again.json() == first.json()


def test_nfr11_the_quiz_database_row_is_one_per_attempt(
    two_students: TwoStudents, engine: Engine
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    body = quiz(given=answers(engine, set_id))
    for _ in range(3):
        client.post(url(set_id), json=body)
    with sessionmaker(bind=engine)() as db:
        assert len(list(db.scalars(select(Completion)))) == 1


@pytest.mark.parametrize("payload", [{"answers": "x"}, {"answers": [{"item_id": "a"}]}])
def test_fr24_a_malformed_answers_body_is_422(two_students: TwoStudents, payload: dict) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    body = {"attempt_id": str(uuid.uuid4()), "kind": "quiz", **payload}
    assert client.post(url(set_id), json=body).status_code == 422


def test_fr24_an_attempt_id_cannot_switch_kind(
    two_students: TwoStudents, engine: Engine, fake_clock: FakeClock
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    attempt = str(uuid.uuid4())
    first = client.post(url(set_id), json={"attempt_id": attempt, "kind": "round"})
    assert first.status_code == 200
    again = client.post(
        url(set_id), json=quiz(given=answers(engine, set_id, 1)) | {"attempt_id": attempt}
    )
    assert again.status_code == 422
