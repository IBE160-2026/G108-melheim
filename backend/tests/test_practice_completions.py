"""Story 3.1: flashcard round completions (FR-4, FR-12, FR-14, FR-29, AD-2, AD-12)."""

import uuid
from datetime import UTC, datetime
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import Engine, create_engine, event, func, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import sessionmaker

from app.modules.practice import repo as practice_repo
from app.modules.practice.models import Completion
from app.modules.study_sets.models import Item
from tests.conftest import FakeClock, TwoStudents
from tests.test_study_sets_background import insert_making, owner_id_of
from tests.test_study_sets_list_delete import make


def url(set_id: str) -> str:
    return f"/api/study-sets/{set_id}/completions"


def body(attempt_id: str | None = None, kind: str = "round") -> dict:
    return {"attempt_id": attempt_id or str(uuid.uuid4()), "kind": kind}


def completions(engine: Engine) -> list[Completion]:
    with sessionmaker(bind=engine)() as db:
        return list(db.scalars(select(Completion).order_by(Completion.completed_at)))


def test_fr12_round_completion_stores_one_row_and_returns_the_result(
    two_students: TwoStudents, engine: Engine, fake_clock: FakeClock
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    with sessionmaker(bind=engine)() as db:
        n = db.scalar(select(func.count()).select_from(Item))
    response = client.post(url(set_id), json=body())
    assert response.status_code == 200, response.text
    assert response.json() == {
        "kind": "round",
        "correct": 0,
        "total": n,
        "xp_earned": 0,
        "first_today": True,
    }
    (row,) = completions(engine)
    assert (row.kind, row.correct, row.xp, row.total) == ("round", 0, 0, n)
    assert row.oslo_day.isoformat() == "2026-12-15"
    assert row.completed_at == fake_clock.now()
    assert str(row.set_id) == set_id


def test_fr14_oslo_day_follows_the_oslo_calendar(
    two_students: TwoStudents, engine: Engine, fake_clock: FakeClock
) -> None:
    set_id = make(two_students.a.client, "Biologi")
    # 23:30 UTC on 15 December is already 16 December in Oslo (UTC+1).
    fake_clock.set(datetime(2026, 12, 15, 23, 30, tzinfo=UTC))
    assert two_students.a.client.post(url(set_id), json=body()).status_code == 200
    assert completions(engine)[0].oslo_day.isoformat() == "2026-12-16"


def test_fr12_repeat_attempt_returns_the_stored_result_and_stores_nothing_new(
    two_students: TwoStudents, engine: Engine, fake_clock: FakeClock
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    payload = body()
    first = client.post(url(set_id), json=payload)
    fake_clock.advance(60)
    second = client.post(url(set_id), json=payload)
    assert second.status_code == 200
    assert second.json() == first.json()
    assert len(completions(engine)) == 1


def test_fr14_first_today_is_the_same_on_a_repeat_post_m3(
    two_students: TwoStudents, fake_clock: FakeClock
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    payload = body()
    assert client.post(url(set_id), json=payload).json()["first_today"] is True
    fake_clock.advance(60)
    assert client.post(url(set_id), json=payload).json()["first_today"] is True


def test_fr14_a_later_completion_the_same_day_is_not_first_today(
    two_students: TwoStudents, fake_clock: FakeClock
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    first = body()
    assert client.post(url(set_id), json=first).json()["first_today"] is True
    fake_clock.advance(60)
    assert client.post(url(set_id), json=body()).json()["first_today"] is False
    # The first one still says true after the later one exists.
    assert client.post(url(set_id), json=first).json()["first_today"] is True


def test_fr14_first_today_is_per_student_and_per_day(
    two_students: TwoStudents, fake_clock: FakeClock
) -> None:
    set_a = make(two_students.a.client, "A")
    set_b = make(two_students.b.client, "B")
    assert two_students.a.client.post(url(set_a), json=body()).json()["first_today"] is True
    assert two_students.b.client.post(url(set_b), json=body()).json()["first_today"] is True
    fake_clock.set(datetime(2026, 12, 16, 12, 0, tzinfo=UTC))
    assert two_students.a.client.post(url(set_a), json=body()).json()["first_today"] is True


def test_fr14_same_instant_is_ordered_by_attempt_id(
    two_students: TwoStudents, fake_clock: FakeClock
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    low, high = (str(uuid.UUID(int=1)), str(uuid.UUID(int=2)))
    assert client.post(url(set_id), json=body(high)).json()["first_today"] is True
    # Same clock reading: the smaller attempt id sorts first, so it takes over.
    assert client.post(url(set_id), json=body(low)).json()["first_today"] is True
    assert client.post(url(set_id), json=body(high)).json()["first_today"] is False


def test_fr4_another_students_set_is_not_found_and_stores_nothing(
    two_students: TwoStudents, engine: Engine
) -> None:
    set_id = make(two_students.a.client, "A sitt")
    response = two_students.b.client.post(url(set_id), json=body())
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "not_found"
    assert completions(engine) == []


def test_fr4_unknown_or_malformed_set_id_is_not_found(two_students: TwoStudents) -> None:
    client = two_students.a.client
    for raw in (str(uuid.uuid4()), "ikke-en-id"):
        response = client.post(url(raw), json=body())
        assert response.status_code == 404
        assert response.json()["error"]["code"] == "not_found"


def test_fr4_an_attempt_id_of_another_student_is_not_found(
    two_students: TwoStudents, engine: Engine
) -> None:
    set_a = make(two_students.a.client, "A")
    set_b = make(two_students.b.client, "B")
    payload = body()
    assert two_students.a.client.post(url(set_a), json=payload).status_code == 200
    response = two_students.b.client.post(url(set_b), json=payload)
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "not_found"
    assert len(completions(engine)) == 1


def test_fr12_a_set_in_making_gives_409_set_not_ready(
    two_students: TwoStudents, engine: Engine
) -> None:
    set_id = insert_making(engine, owner_id_of(engine, "student_a"))
    response = two_students.a.client.post(url(str(set_id)), json=body())
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "set_not_ready"
    assert completions(engine) == []


def test_fr12_quiz_kind_is_refused_for_now_with_422(
    two_students: TwoStudents, engine: Engine
) -> None:
    set_id = make(two_students.a.client, "Biologi")
    response = two_students.a.client.post(url(set_id), json=body(kind="quiz"))
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_input"
    assert completions(engine) == []


@pytest.mark.parametrize(
    "payload",
    [{}, {"kind": "round"}, {"attempt_id": "x", "kind": "round"}, body(kind="annet")],
)
def test_fr12_a_bad_body_gives_422_invalid_input(two_students: TwoStudents, payload: dict) -> None:
    set_id = make(two_students.a.client, "Biologi")
    response = two_students.a.client.post(url(set_id), json=payload)
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_input"


def test_fr4_the_route_needs_a_session(client) -> None:
    response = client.post(url(str(uuid.uuid4())), json=body())
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "not_authenticated"


def test_nfr11_a_race_on_the_unique_key_returns_the_winners_result(
    two_students: TwoStudents, engine: Engine, monkeypatch: pytest.MonkeyPatch
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    payload = body()
    real = practice_repo.get_by_attempt
    calls = {"n": 0}

    def late_lookup(db, attempt_id):
        # The first lookup misses (the other request has not committed yet), as in a race.
        calls["n"] += 1
        if calls["n"] == 1:
            return None
        return real(db, attempt_id)

    assert client.post(url(set_id), json=payload).status_code == 200
    monkeypatch.setattr(practice_repo, "get_by_attempt", late_lookup)
    response = client.post(url(set_id), json=payload)
    assert response.status_code == 200
    assert response.json()["first_today"] is True
    assert len(completions(engine)) == 1


def test_fr29_deleting_the_set_keeps_the_completion_with_set_id_null(
    two_students: TwoStudents, engine: Engine
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    client.post(url(set_id), json=body())
    # SQLite only enforces ON DELETE SET NULL with foreign keys on (core.db turns them on).
    with engine.connect() as conn:
        assert conn.execute(text("PRAGMA foreign_keys")).scalar() == 1
    assert client.delete(f"/api/study-sets/{set_id}").status_code == 204
    (row,) = completions(engine)
    assert row.set_id is None


def test_fr12_the_database_refuses_a_duplicate_attempt_id_and_a_bad_kind(
    two_students: TwoStudents, engine: Engine
) -> None:
    owner = owner_id_of(engine, "student_a")
    attempt = uuid.uuid4()

    def row(kind: str = "round", attempt_id: uuid.UUID = attempt) -> Completion:
        return Completion(
            attempt_id=attempt_id,
            owner_id=owner,
            kind=kind,
            correct=0,
            total=1,
            xp=0,
            completed_at=datetime(2026, 12, 15, tzinfo=UTC),
            oslo_day=datetime(2026, 12, 15, tzinfo=UTC).date(),
        )

    with sessionmaker(bind=engine)() as db:
        db.add(row())
        db.commit()
    for bad in (row(), row(kind="annet", attempt_id=uuid.uuid4())):
        with sessionmaker(bind=engine)() as db:
            db.add(bad)
            with pytest.raises(IntegrityError):
                db.commit()


def test_fr26_a_retry_after_the_set_was_deleted_returns_the_stored_result(
    two_students: TwoStudents, engine: Engine
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    payload = body()
    first = client.post(url(set_id), json=payload)
    assert client.delete(f"/api/study-sets/{set_id}").status_code == 204
    again = client.post(url(set_id), json=payload)
    assert again.status_code == 200
    assert again.json() == first.json()
    assert len(completions(engine)) == 1
    # A new attempt for the deleted set is still not found.
    assert client.post(url(set_id), json=body()).status_code == 404


def test_fr4_an_attempt_stored_for_another_set_is_not_found(
    two_students: TwoStudents, engine: Engine
) -> None:
    client = two_students.a.client
    one = make(client, "En")
    two = make(client, "To")
    payload = body()
    assert client.post(url(one), json=payload).status_code == 200
    response = client.post(url(two), json=payload)
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "not_found"
    assert len(completions(engine)) == 1


def test_nfr11_a_set_deleted_during_the_insert_gives_404_not_500(
    two_students: TwoStudents, engine: Engine, monkeypatch: pytest.MonkeyPatch
) -> None:
    client = two_students.a.client
    set_id = make(client, "Biologi")
    real_add = practice_repo.add_completion

    def add_after_delete(db, completion):
        # The set goes away between the status check and the insert: the foreign key fails.
        with engine.begin() as conn:
            conn.execute(text("DELETE FROM study_sets"))
        real_add(db, completion)

    monkeypatch.setattr(practice_repo, "add_completion", add_after_delete)
    response = client.post(url(set_id), json=body())
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "not_found"
    assert completions(engine) == []


def test_fr29_migrated_schema_keeps_the_completion_with_set_id_null_after_a_delete(
    tmp_path: Path,
) -> None:
    config = Config(str(Path(__file__).resolve().parent.parent / "alembic.ini"))
    url_ = f"sqlite:///{tmp_path / 'parity.db'}"
    config.set_main_option("sqlalchemy.url", url_)
    command.upgrade(config, "head")
    engine = create_engine(url_)

    @event.listens_for(engine, "connect")
    def _fk_on(dbapi_connection, _record) -> None:
        dbapi_connection.execute("PRAGMA foreign_keys=ON")

    user, study_set, attempt = uuid.uuid4(), uuid.uuid4(), uuid.uuid4()
    day = datetime(2026, 12, 15, tzinfo=UTC)
    with engine.begin() as conn:
        assert conn.execute(text("PRAGMA foreign_keys")).scalar() == 1
        # Insert through the ORM models so every NOT NULL column of the migrated tables is met.
        from app.modules.identity.models import User
        from app.modules.study_sets.models import StudySet

        session = sessionmaker(bind=conn)()
        session.add(
            User(id=user, username="p", username_key="p", password_hash="x", created_at=day)
        )
        session.flush()
        session.add(
            StudySet(
                id=study_set,
                owner_id=user,
                name="S",
                lang="nb",
                cause="no_key",
                status="ready",
                seed="s",
                created_at=day,
            )
        )
        session.flush()
        session.add(
            Completion(
                attempt_id=attempt,
                owner_id=user,
                set_id=study_set,
                kind="round",
                correct=0,
                total=1,
                xp=0,
                completed_at=day,
                oslo_day=day.date(),
            )
        )
        session.flush()
        conn.execute(text("DELETE FROM study_sets"))
        rows = conn.execute(text("SELECT set_id FROM completions")).all()
    assert [r[0] for r in rows] == [None]
