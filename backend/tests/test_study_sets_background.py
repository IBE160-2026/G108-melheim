"""Story 2.3: the set is made in the background (FR-4, FR-15, NFR-11, AD-5, AD-9)."""

import uuid
from datetime import UTC, datetime

from sqlalchemy import Engine, func, select
from sqlalchemy.orm import sessionmaker

from app.core.settings import get_settings
from app.modules.generation import service as generation
from app.modules.notes.models import NotePage
from app.modules.study_sets import repo, service
from app.modules.study_sets.models import Item, StudySet
from tests.test_study_sets import NB


def post(client, key: str | None = None, text: str = NB, name: str = ""):
    headers = {"Idempotency-Key": key} if key else {}
    return client.post(
        "/api/study-sets", data={"name": name, "lang": "nb", "text": text}, headers=headers
    )


def factory_for(engine: Engine) -> sessionmaker:
    return sessionmaker(bind=engine, expire_on_commit=False)


def insert_making(engine: Engine, owner_id: uuid.UUID, text: str = NB) -> uuid.UUID:
    """A set as left behind by a stopped backend: `making`, with its page, no items."""
    set_id = uuid.uuid4()
    with factory_for(engine)() as db:
        db.add(
            StudySet(
                id=set_id,
                owner_id=owner_id,
                name="Halvferdig",
                lang="nb",
                cause=None,
                status="making",
                seed=generation.seed_for([generation.PageText(None, text)]),
                created_at=datetime(2026, 12, 15, tzinfo=UTC),
            )
        )
        db.flush()
        db.add(NotePage(set_id=set_id, page_no=None, text=text))
        db.commit()
    return set_id


def owner_id_of(engine: Engine, username: str) -> uuid.UUID:
    from app.modules.identity.models import User

    with factory_for(engine)() as db:
        return db.scalar(select(User.id).where(User.username == username))


def count_sets(engine: Engine) -> int:
    with factory_for(engine)() as db:
        return db.scalar(select(func.count()).select_from(StudySet))


def test_fr15_create_answers_202_and_the_set_is_ready_after_the_job(two_students) -> None:
    client = two_students.a.client
    response = post(client)
    assert response.status_code == 202
    set_id = response.json()["id"]
    status = client.get(f"/api/study-sets/{set_id}/status").json()
    assert set(status) == {"id", "name", "status", "ai_mode", "created_at"}
    assert status["status"] == "ready" and status["ai_mode"] is False
    detail = client.get(f"/api/study-sets/{set_id}").json()
    assert detail["item_count"] >= 3 and detail["cause"] == "no_key"


def test_fr15_checks_still_run_before_anything_is_saved(two_students, engine) -> None:
    client = two_students.a.client
    assert post(client, key="k1", text="").json()["error"]["code"] == "text_empty"
    assert post(client, key="k2", text="stikkord en to tre").json()["error"]["code"] == "no_items"
    assert count_sets(engine) == 0


def test_fr15_the_set_is_saved_as_making_before_the_job_runs(two_students, engine, monkeypatch):
    # Stop the job from running, to see what the request itself saved.
    monkeypatch.setattr(service, "finish_set", lambda *args, **kwargs: None)
    client = two_students.a.client
    set_id = post(client).json()["id"]
    assert client.get(f"/api/study-sets/{set_id}/status").json()["status"] == "making"
    with factory_for(engine)() as db:
        row = db.get(StudySet, uuid.UUID(set_id))
        assert row.status == "making" and row.cause is None
        assert db.scalar(select(func.count()).select_from(NotePage)) == 1
        assert db.scalar(select(func.count()).select_from(Item)) == 0


def test_fr15_409_set_not_ready_while_making(two_students, engine, monkeypatch) -> None:
    monkeypatch.setattr(service, "finish_set", lambda *args, **kwargs: None)
    client = two_students.a.client
    set_id = post(client).json()["id"]
    response = client.get(f"/api/study-sets/{set_id}")
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "set_not_ready"


def test_fr15_the_same_key_returns_the_same_id_and_makes_one_set(two_students, engine) -> None:
    client = two_students.a.client
    first = post(client, key="abc")
    second = post(client, key="abc")
    assert first.status_code == second.status_code == 202
    assert first.json() == second.json()
    assert count_sets(engine) == 1


def test_fr15_another_key_or_another_student_makes_another_set(two_students, engine) -> None:
    a, b = two_students.a.client, two_students.b.client
    ids = {post(a, key="abc").json()["id"], post(a, key="def").json()["id"]}
    ids.add(post(b, key="abc").json()["id"])
    assert len(ids) == 3


def test_fr15_no_key_means_no_deduplication(two_students, engine) -> None:
    client = two_students.a.client
    assert post(client).json()["id"] != post(client).json()["id"]
    assert count_sets(engine) == 2


def test_nfr11_a_key_that_is_too_long_is_refused(two_students) -> None:
    response = post(two_students.a.client, key="k" * 101)
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_input"


def test_nfr11_two_requests_racing_for_one_key_make_one_set_and_no_500(
    two_students, engine, monkeypatch
) -> None:
    client = two_students.a.client
    winner = post(client, key="race").json()["id"]
    # The second request looked for the key before the first one committed: its lookup
    # finds nothing, its insert loses the unique-key race, and it answers with the winner.
    real_lookup = repo.get_set_by_key
    calls = {"n": 0}

    def late_lookup(db, owner_id, key):
        calls["n"] += 1
        return None if calls["n"] == 1 else real_lookup(db, owner_id, key)

    monkeypatch.setattr(repo, "get_set_by_key", late_lookup)
    response = post(client, key="race")
    assert response.status_code == 202
    assert response.json()["id"] == winner
    assert count_sets(engine) == 1


def test_fr4_status_and_detail_of_another_students_set_are_not_found(two_students) -> None:
    set_id = post(two_students.a.client).json()["id"]
    for path in (f"/api/study-sets/{set_id}/status", f"/api/study-sets/{set_id}"):
        response = two_students.b.client.get(path)
        assert response.status_code == 404
        assert response.json()["error"]["code"] == "not_found"
    unknown = two_students.b.client.get(f"/api/study-sets/{uuid.uuid4()}/status")
    assert unknown.status_code == 404
    assert two_students.b.client.get("/api/study-sets/abc/status").status_code == 404


def test_fr4_the_status_route_needs_a_session(client) -> None:
    assert client.get(f"/api/study-sets/{uuid.uuid4()}/status").status_code == 401


def test_fr15_startup_recovery_without_a_key_uses_cause_no_key(two_students, engine) -> None:
    owner = owner_id_of(engine, "student_a")
    set_id = insert_making(engine, owner)
    assert service.recover_making(factory_for(engine), key_is_set=False) == 1
    detail = two_students.a.client.get(f"/api/study-sets/{set_id}").json()
    assert detail["cause"] == "no_key" and detail["item_count"] >= 3


def test_fr15_startup_recovery_with_a_key_uses_cause_timeout(two_students, engine) -> None:
    owner = owner_id_of(engine, "student_a")
    set_id = insert_making(engine, owner)
    service.recover_making(factory_for(engine), key_is_set=True)
    assert two_students.a.client.get(f"/api/study-sets/{set_id}").json()["cause"] == "timeout"


def test_fr15_the_app_recovers_making_sets_when_it_starts(app, engine, monkeypatch) -> None:
    from fastapi.testclient import TestClient

    with TestClient(app) as first:  # creates a student and a set, then leaves it `making`
        monkeypatch.setattr(service, "finish_set", lambda *args, **kwargs: None)
        first.post(
            "/api/auth/register",
            json={"username": "late", "password": "hemmelig1", "confirm_password": "hemmelig1"},
        )
        set_id = post(first).json()["id"]
        assert first.get(f"/api/study-sets/{set_id}/status").json()["status"] == "making"
    monkeypatch.undo()
    with TestClient(app) as second:  # startup runs recovery
        second.post("/api/auth/login", json={"username": "late", "password": "hemmelig1"})
        assert second.get(f"/api/study-sets/{set_id}/status").json()["status"] == "ready"


def test_fr15_a_key_in_settings_does_not_change_test_mode(two_students, monkeypatch) -> None:
    monkeypatch.setenv("OPENROUTER_API_KEY", "sk-or-v1-fake")
    get_settings.cache_clear()
    try:
        set_id = post(two_students.a.client).json()["id"]
        detail = two_students.a.client.get(f"/api/study-sets/{set_id}").json()
        assert detail["cause"] == "no_key"
    finally:
        get_settings.cache_clear()


def test_nfr11_a_replayed_key_still_validates_the_body(two_students) -> None:
    client = two_students.a.client
    post(client, key="same")
    response = post(client, key="same", text="")
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "text_empty"


def test_nfr11_a_set_removed_mid_job_saves_nothing_and_does_not_crash(
    two_students, engine, monkeypatch
) -> None:
    owner = owner_id_of(engine, "student_a")
    set_id = insert_making(engine, owner)
    real_make = generation.make_items

    def delete_then_make(pages, lang, seed, *rest):
        with factory_for(engine)() as db:  # the student deletes the set while it is made
            repo.delete_set_for_job(db, set_id)
            db.commit()
        return real_make(pages, lang, seed, *rest)

    monkeypatch.setattr(generation, "make_items", delete_then_make)
    service.finish_set(factory_for(engine), set_id)  # must not raise
    with factory_for(engine)() as db:
        assert db.scalar(select(func.count()).select_from(Item)) == 0
        assert db.get(StudySet, set_id) is None


def test_nfr11_a_set_that_is_not_there_is_ignored(engine) -> None:
    service.finish_set(factory_for(engine), uuid.uuid4())


def test_nfr11_a_job_that_fails_keeps_the_set_for_startup_recovery(
    two_students, engine, monkeypatch, caplog
) -> None:
    owner = owner_id_of(engine, "student_a")
    set_id = insert_making(engine, owner)
    real_make = generation.make_items

    def boom(*args, **kwargs):
        raise RuntimeError("generator broke")

    monkeypatch.setattr(generation, "make_items", boom)
    service.finish_set(factory_for(engine), set_id)  # must not raise
    assert "the background job failed" in caplog.text
    with factory_for(engine)() as db:
        assert db.get(StudySet, set_id).status == "making"
    monkeypatch.setattr(generation, "make_items", real_make)
    service.recover_making(factory_for(engine), key_is_set=False)
    assert two_students.a.client.get(f"/api/study-sets/{set_id}").status_code == 200


def test_nfr11_a_job_that_finds_no_items_removes_the_set(two_students, engine) -> None:
    owner = owner_id_of(engine, "student_a")
    set_id = insert_making(engine, owner, text="stikkord en to tre")
    service.finish_set(factory_for(engine), set_id)
    with factory_for(engine)() as db:
        assert db.get(StudySet, set_id) is None
