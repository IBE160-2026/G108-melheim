"""Story 2.7: the seed makes the test user and its sample set (FR-3, FR-14, NFR-2, AD-9)."""

from fastapi.testclient import TestClient
from sqlalchemy import Engine, func, select
from sqlalchemy.orm import sessionmaker

from app import seed
from app.modules.identity.models import User
from app.modules.study_sets.models import Item, StudySet
from tests.conftest import REPO_ROOT

SAMPLE_DIR = REPO_ROOT / "sample-notes"


def run_seed(engine: Engine) -> None:
    seed.run(sessionmaker(bind=engine, expire_on_commit=False), SAMPLE_DIR)


def counts(engine: Engine) -> tuple[int, int, int]:
    """Rows in users, study_sets and items."""
    with sessionmaker(bind=engine)() as db:
        users, sets, items = (
            db.scalar(select(func.count()).select_from(model)) for model in (User, StudySet, Item)
        )
    return users, sets, items


def test_fr3_the_seed_makes_one_test_user_and_one_sample_set(engine: Engine) -> None:
    run_seed(engine)
    users, sets, items = counts(engine)
    assert (users, sets) == (1, 1)
    assert items >= 1
    with sessionmaker(bind=engine)() as db:
        study_set = db.scalars(select(StudySet)).one()
        assert (study_set.status, study_set.cause, study_set.lang) == ("ready", "sample", "nb")
        assert study_set.name == seed.SAMPLE_NAME


def test_fr3_running_the_seed_again_makes_nothing_new(engine: Engine) -> None:
    run_seed(engine)
    first = counts(engine)
    run_seed(engine)
    run_seed(engine)
    assert counts(engine) == first


def test_fr3_the_test_user_logs_in_and_sees_the_sample_set(engine: Engine, client: TestClient):
    run_seed(engine)
    response = client.post(
        "/api/auth/login", json={"username": "testbruker", "password": "testpassord"}
    )
    assert response.status_code == 200, response.text
    rows = client.get("/api/study-sets").json()
    assert len(rows) == 1
    assert rows[0]["cause"] == "sample"
    assert rows[0]["item_count"] >= 10
    detail = client.get(f"/api/study-sets/{rows[0]['id']}").json()
    assert detail["cause"] == "sample"
    assert all(item["quote"] and item["page_no"] for item in detail["items"])


def test_fr3_another_students_list_does_not_hold_the_sample_set(
    engine: Engine, two_students
) -> None:
    run_seed(engine)
    assert two_students.a.client.get("/api/study-sets").json() == []


def test_fr3_a_deleted_sample_set_is_made_again_but_never_a_second_one(engine: Engine) -> None:
    run_seed(engine)
    with sessionmaker(bind=engine)() as db:
        db.delete(db.scalars(select(StudySet)).one())
        db.commit()
    assert counts(engine)[1] == 0
    run_seed(engine)
    run_seed(engine)
    assert counts(engine)[0:2] == (1, 1)


def test_fr3_a_user_who_has_a_set_of_their_own_gets_no_sample_set(engine: Engine) -> None:
    run_seed(engine)
    with sessionmaker(bind=engine)() as db:
        study_set = db.scalars(select(StudySet)).one()
        study_set.name = "Mitt eget"
        db.commit()
    run_seed(engine)
    assert counts(engine)[1] == 1


def test_nfr2_the_seed_uses_no_network_and_no_key(engine: Engine, monkeypatch) -> None:
    import socket

    def refuse(*args, **kwargs):
        raise AssertionError("the seed opened a network connection")

    monkeypatch.setattr(socket.socket, "connect", refuse)
    run_seed(engine)
    assert counts(engine)[1] == 1


def test_fr3_a_missing_sample_folder_does_not_stop_the_seed(engine: Engine, tmp_path) -> None:
    seed.run(sessionmaker(bind=engine, expire_on_commit=False), tmp_path)
    assert counts(engine)[0:2] == (1, 0)
    run_seed(engine)  # the next start with the folder in place makes the set
    assert counts(engine)[0:2] == (1, 1)


def test_fr3_a_sample_set_left_in_making_is_finished_with_the_sample_cause(engine: Engine) -> None:
    from app.modules.study_sets import service as study_sets
    from app.modules.study_sets.service import Upload

    factory = sessionmaker(bind=engine, expire_on_commit=False)
    seed._test_user(factory)  # the user, with no set yet
    with factory() as db:
        owner = db.scalars(select(User)).one().id
        data = (SAMPLE_DIR / seed.SAMPLE_FILE).read_bytes()
        study_sets.create_study_set(
            db,
            owner,
            seed.SAMPLE_NAME,
            "nb",
            "",
            upload=Upload(seed.SAMPLE_FILE, data),
            idempotency_key=study_sets.SAMPLE_SET_KEY,
        )  # saved as `making`, as if the start stopped here
    run_seed(engine)
    with sessionmaker(bind=engine)() as db:
        study_set = db.scalars(select(StudySet)).one()
        assert (study_set.status, study_set.cause) == ("ready", "sample")
