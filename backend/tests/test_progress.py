"""Story 3.3: GET /api/progress, total XP as a sum (FR-25, FR-29, FR-4)."""

import uuid

from sqlalchemy import Engine

from tests.conftest import TwoStudents
from tests.test_practice_completions import url
from tests.test_practice_quiz import answers, quiz
from tests.test_study_sets_list_delete import make


def test_fr25_total_xp_is_zero_without_completions(two_students: TwoStudents) -> None:
    response = two_students.a.client.get("/api/progress")
    assert response.status_code == 200
    body = response.json()
    assert body["total_xp"] == 0
    assert body["streak"] == 0
    assert body["today_counted"] is False


def test_fr25_total_xp_is_the_sum_of_the_students_quizzes_and_rounds_add_nothing(
    two_students: TwoStudents, engine: Engine
) -> None:
    client = two_students.a.client
    one = make(client, "En")
    two = make(client, "To")
    client.post(url(one), json=quiz(given=answers(engine, one, 2)))
    client.post(url(two), json=quiz(given=answers(engine, two, 1)))
    client.post(url(two), json={"attempt_id": str(uuid.uuid4()), "kind": "round"})
    assert client.get("/api/progress").json()["total_xp"] == 30


def test_fr4_total_xp_is_per_student(two_students: TwoStudents, engine: Engine) -> None:
    set_id = make(two_students.a.client, "A")
    two_students.a.client.post(url(set_id), json=quiz(given=answers(engine, set_id, 2)))
    assert two_students.a.client.get("/api/progress").json()["total_xp"] == 20
    assert two_students.b.client.get("/api/progress").json()["total_xp"] == 0


def test_fr29_total_xp_is_unchanged_after_deleting_the_set(
    two_students: TwoStudents, engine: Engine
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    client.post(url(set_id), json=quiz(given=answers(engine, set_id, 3)))
    assert client.delete(f"/api/study-sets/{set_id}").status_code == 204
    assert client.get("/api/progress").json()["total_xp"] == 30


def test_fr4_progress_needs_a_session(client) -> None:
    response = client.get("/api/progress")
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "not_authenticated"
