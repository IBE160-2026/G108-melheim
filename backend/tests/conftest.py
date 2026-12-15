"""Shared test setup (AD-15): no key, no network, SQLite in memory, fake clock."""

import os
from collections.abc import Iterator
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import Engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

# Empty key before the app is imported, so nothing can start in AI mode.
os.environ["OPENROUTER_API_KEY"] = ""

from app.core import clock  # noqa: E402
from app.core.db import Base, get_db, get_session_factory, make_engine  # noqa: E402
from app.core.settings import Settings, get_settings  # noqa: E402
from app.main import create_app  # noqa: E402

# Repo root: /repo in the test container (files mounted read-only),
# otherwise the folder above backend/.
REPO_ROOT = Path(os.environ.get("REPO_ROOT", Path(__file__).resolve().parents[2]))


@pytest.fixture(autouse=True)
def _empty_key(monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    monkeypatch.setenv("OPENROUTER_API_KEY", "")
    get_settings.cache_clear()
    yield
    get_settings.cache_clear()


@pytest.fixture
def engine() -> Iterator[Engine]:
    eng = make_engine(
        "sqlite+pysqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(eng)
    yield eng
    eng.dispose()


@pytest.fixture
def db_session(engine: Engine) -> Iterator[Session]:
    with sessionmaker(bind=engine, expire_on_commit=False)() as session:
        yield session


@pytest.fixture
def settings() -> Settings:
    return Settings(openrouter_api_key="")


@pytest.fixture
def app(engine: Engine, settings: Settings) -> FastAPI:
    application = create_app()

    def _db() -> Iterator[Session]:
        with sessionmaker(bind=engine, expire_on_commit=False)() as session:
            yield session

    application.dependency_overrides[get_db] = _db
    # The background job and startup recovery open their own sessions on the test engine.
    application.dependency_overrides[get_session_factory] = lambda: sessionmaker(
        bind=engine, expire_on_commit=False
    )
    application.dependency_overrides[get_settings] = lambda: settings
    return application


@pytest.fixture
def client(app: FastAPI) -> Iterator[TestClient]:
    with TestClient(app, raise_server_exceptions=False) as test_client:
        yield test_client


class FakeClock:
    """Replaces app.core.clock while a test runs. Starts at a fixed UTC time."""

    def __init__(self, start: datetime) -> None:
        self.current = start
        self.mono = 1000.0

    def now(self) -> datetime:
        return self.current

    def monotonic(self) -> float:
        return self.mono

    def set(self, moment: datetime) -> None:
        self.current = moment

    def advance(self, seconds: float) -> None:
        self.current += timedelta(seconds=seconds)
        self.mono += seconds


@pytest.fixture
def fake_clock(monkeypatch: pytest.MonkeyPatch) -> FakeClock:
    fake = FakeClock(datetime(2026, 12, 15, 12, 0, tzinfo=UTC))
    monkeypatch.setattr(clock, "now", fake.now)
    monkeypatch.setattr(clock, "monotonic", fake.monotonic)
    return fake


@dataclass
class Student:
    """One logged-in student in a test: their username and their own client."""

    username: str
    client: TestClient


@dataclass
class TwoStudents:
    a: Student
    b: Student


STUDENT_PASSWORD = "hemmelig1"


@pytest.fixture
def two_students(app: FastAPI) -> Iterator[TwoStudents]:
    """Two students, A and B, each logged in with their own client (FR-4, AD-10).

    Each client has its own cookie jar, so a request through ``a.client`` is
    made as A and one through ``b.client`` as B. Use it for every owned route
    that later stories add: create the data as A, then check that B gets the
    same ``404 not_found`` for it as for an id that does not exist::

        def test_fr4_b_cannot_open_a_set(two_students):
            set_id = two_students.a.client.post("/api/study-sets", ...).json()["id"]
            response = two_students.b.client.get(f"/api/study-sets/{set_id}")
            assert response.status_code == 404
            assert response.json()["error"]["code"] == "not_found"
    """
    with (
        TestClient(app, raise_server_exceptions=False) as client_a,
        TestClient(app, raise_server_exceptions=False) as client_b,
    ):
        students = []
        for username, client in (("student_a", client_a), ("student_b", client_b)):
            response = client.post(
                "/api/auth/register",
                json={
                    "username": username,
                    "password": STUDENT_PASSWORD,
                    "confirm_password": STUDENT_PASSWORD,
                },
            )
            assert response.status_code == 201, response.text
            students.append(Student(username=username, client=client))
        yield TwoStudents(a=students[0], b=students[1])
