"""Story 2.6: list and delete study sets (FR-4, FR-28, FR-29, NFR-11, AD-10)."""

import uuid
from datetime import UTC, datetime

from sqlalchemy import Engine, func, select
from sqlalchemy.orm import sessionmaker

from app.modules.notes.models import NotePage
from app.modules.study_sets.models import Item, StudySet
from tests.conftest import TwoStudents
from tests.test_study_sets import NB
from tests.test_study_sets_background import insert_making, owner_id_of


def make(client, name: str) -> str:
    response = client.post("/api/study-sets", data={"name": name, "lang": "nb", "text": NB})
    assert response.status_code == 202, response.text
    return response.json()["id"]


def counts(engine: Engine) -> tuple[int, int, int]:
    """Rows in study_sets, items and note_pages."""
    with sessionmaker(bind=engine)() as db:
        sets, items, pages = (
            db.scalar(select(func.count()).select_from(model))
            for model in (StudySet, Item, NotePage)
        )
    return sets, items, pages


def test_fr28_list_is_newest_first_with_summary_fields(two_students: TwoStudents, engine) -> None:
    client = two_students.a.client
    first = make(client, "Eldst")
    second = make(client, "Nyest")
    # Give the first set an older date so the order does not depend on the clock.
    with sessionmaker(bind=engine)() as db:
        db.get(StudySet, uuid.UUID(first)).created_at = datetime(2026, 1, 1, tzinfo=UTC)
        db.commit()
    response = client.get("/api/study-sets")
    assert response.status_code == 200
    rows = response.json()
    assert [row["name"] for row in rows] == ["Nyest", "Eldst"]
    assert rows[0]["id"] == second
    assert set(rows[0]) == {"id", "name", "created_at", "item_count", "cause"}
    assert rows[0]["item_count"] > 0
    assert rows[0]["cause"] == "no_key"


def test_fr28_list_is_empty_for_a_new_student(two_students: TwoStudents) -> None:
    assert two_students.a.client.get("/api/study-sets").json() == []


def test_fr28_a_set_in_making_is_not_listed(two_students: TwoStudents, engine) -> None:
    insert_making(engine, owner_id_of(engine, "student_a"))
    assert two_students.a.client.get("/api/study-sets").json() == []


def test_fr4_list_shows_only_own_sets(two_students: TwoStudents) -> None:
    make(two_students.a.client, "A sitt")
    assert [r["name"] for r in two_students.a.client.get("/api/study-sets").json()] == ["A sitt"]
    assert two_students.b.client.get("/api/study-sets").json() == []


def test_fr4_list_needs_a_session(client) -> None:
    assert client.get("/api/study-sets").status_code == 401
    assert client.delete("/api/study-sets/x").status_code == 401


def test_fr29_delete_removes_set_notes_and_items(two_students: TwoStudents, engine) -> None:
    client = two_students.a.client
    set_id = make(client, "Bort")
    keep = make(client, "Behold")
    sets, items, pages = counts(engine)
    assert sets == 2 and items > 0 and pages == 2

    response = client.delete(f"/api/study-sets/{set_id}")
    assert response.status_code == 204
    assert response.content == b""
    sets_after, items_after, pages_after = counts(engine)
    assert (sets_after, pages_after) == (1, 1)
    assert 0 < items_after < items
    assert [r["id"] for r in client.get("/api/study-sets").json()] == [keep]
    assert client.get(f"/api/study-sets/{set_id}").status_code == 404


def test_nfr11_a_second_delete_is_not_found_not_a_crash(two_students: TwoStudents) -> None:
    client = two_students.a.client
    set_id = make(client, "Bort")
    assert client.delete(f"/api/study-sets/{set_id}").status_code == 204
    again = client.delete(f"/api/study-sets/{set_id}")
    assert again.status_code == 404
    assert again.json()["error"]["code"] == "not_found"
    assert client.delete("/api/study-sets/ikke-en-id").status_code == 404


def test_fr4_b_cannot_delete_as_sets(two_students: TwoStudents, engine) -> None:
    set_id = make(two_students.a.client, "Min")
    response = two_students.b.client.delete(f"/api/study-sets/{set_id}")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "not_found"
    assert counts(engine)[0] == 1


def test_fr29_a_set_in_making_cannot_be_deleted(two_students: TwoStudents, engine) -> None:
    set_id = insert_making(engine, owner_id_of(engine, "student_a"))
    response = two_students.a.client.delete(f"/api/study-sets/{set_id}")
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "set_not_ready"
    assert counts(engine)[0] == 1


def test_fr29_the_delete_statement_itself_skips_a_set_in_making(
    two_students: TwoStudents, engine
) -> None:
    """The status check is part of the DELETE, so a set that flips back cannot be removed."""
    from app.modules.study_sets import repo

    owner = owner_id_of(engine, "student_a")
    set_id = insert_making(engine, owner)
    with sessionmaker(bind=engine)() as db:
        assert repo.delete_set(db, owner, set_id) is False
        db.rollback()
    assert counts(engine)[0] == 1


def test_fr28_a_ready_set_without_a_cause_is_not_listed(two_students: TwoStudents, engine) -> None:
    """A damaged row must not turn the whole home list into a 500."""
    set_id = make(two_students.a.client, "Skadet")
    make(two_students.a.client, "Hel")
    with sessionmaker(bind=engine)() as db:
        db.get(StudySet, uuid.UUID(set_id)).cause = None
        db.commit()
    response = two_students.a.client.get("/api/study-sets")
    assert response.status_code == 200
    assert [r["name"] for r in response.json()] == ["Hel"]
