"""Log-in, sessions and log-out (Story 1.4): FR-1, FR-2, NFR-7, AD-11."""

import hashlib
import logging
import unicodedata
from datetime import timedelta
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import Engine, create_engine, inspect, select
from sqlalchemy.orm import Session

from app.modules.identity.models import Session as LoginSession
from tests.conftest import FakeClock

BACKEND_DIR = Path(__file__).resolve().parents[1]
PASSWORD = "hemmelig1"


def _sign_up(client: TestClient, username: str = "sara_n", password: str = PASSWORD) -> None:
    response = client.post(
        "/api/auth/register",
        json={"username": username, "password": password, "confirm_password": password},
    )
    assert response.status_code == 201, response.text
    # Start each log-in test logged out, as in a fresh browser.
    client.cookies.clear()


def _log_in(client: TestClient, username: str = "sara_n", password: str = PASSWORD):
    return client.post("/api/auth/login", json={"username": username, "password": password})


def _sessions(db_session: Session) -> list[LoginSession]:
    db_session.expire_all()
    return list(db_session.scalars(select(LoginSession)))


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _stored_hashes(db_session: Session) -> set[str]:
    return {row.token_hash for row in _sessions(db_session)}


def _set_cookie_header(response) -> str:
    headers = response.headers.get_list("set-cookie")
    assert len(headers) == 1, headers
    return headers[0]


def test_fr2_right_log_in_sets_the_session_cookie_with_its_flags(
    client: TestClient, fake_clock: FakeClock, db_session: Session
) -> None:
    _sign_up(client)
    response = _log_in(client)

    assert response.status_code == 200, response.text
    assert set(response.json()) == {"id", "username"}
    assert response.json()["username"] == "sara_n"
    cookie = _set_cookie_header(response)
    parts = [part.strip().lower() for part in cookie.split(";")]
    assert parts[0].startswith("session=")
    assert "httponly" in parts
    assert "samesite=lax" in parts
    assert "path=/" in parts
    assert "max-age=2592000" in parts


def test_nfr7_only_the_token_hash_is_stored_with_a_30_day_expiry(
    client: TestClient, fake_clock: FakeClock, db_session: Session
) -> None:
    _sign_up(client)
    _log_in(client)
    token = client.cookies.get("session")
    assert token

    # Sign-up made one session, log-in another; neither row holds a raw token.
    sessions = _sessions(db_session)
    assert len(sessions) == 2
    assert all(token not in row.token_hash for row in sessions)
    stored = next(row for row in sessions if row.token_hash == _hash(token))
    assert len(stored.token_hash) == 64
    assert stored.expires_at == fake_clock.now() + timedelta(days=30)


def test_fr2_wrong_password_and_unknown_username_give_identical_401(
    client: TestClient,
) -> None:
    _sign_up(client)
    wrong_password = _log_in(client, password="feil-passord")
    unknown_user = _log_in(client, username="finnes_ikke")

    for response in (wrong_password, unknown_user):
        assert response.status_code == 401
        assert response.json() == {
            "error": {"code": "invalid_credentials", "field": None, "params": None}
        }
    assert wrong_password.content == unknown_user.content
    # A wrong password sets no cookie and clears none (AD-11).
    assert "set-cookie" not in wrong_password.headers
    assert "set-cookie" not in unknown_user.headers


def test_fr2_failed_log_in_keeps_an_existing_session(client: TestClient) -> None:
    _sign_up(client)
    _log_in(client)
    token = client.cookies.get("session")
    response = _log_in(client, password="feil-passord")
    assert response.status_code == 401
    assert "set-cookie" not in response.headers
    assert client.cookies.get("session") == token
    assert client.get("/api/me").status_code == 200


def test_fr2_username_ignores_case_and_spaces_and_password_uses_nfc(
    client: TestClient,
) -> None:
    _sign_up(client, username="Åse_1", password="blåbær123")
    # Another case, surrounding spaces, and «å» typed as a + combining ring.
    nfd_password = unicodedata.normalize("NFD", "blåbær123")
    assert nfd_password != "blåbær123"
    response = _log_in(client, username="  åSE_1 ", password=nfd_password)
    assert response.status_code == 200, response.text
    assert response.json()["username"] == "Åse_1"


def test_fr2_password_over_72_bytes_gives_invalid_credentials_not_a_crash(
    client: TestClient,
) -> None:
    _sign_up(client)
    response = _log_in(client, password="æ" * 40)
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "invalid_credentials"


def test_fr2_missing_field_gives_invalid_input(client: TestClient) -> None:
    response = client.post("/api/auth/login", json={"username": "sara_n"})
    assert response.status_code == 422
    assert response.json()["error"] == {
        "code": "invalid_input",
        "field": "password",
        "params": None,
    }


def test_fr2_me_returns_the_logged_in_student(client: TestClient) -> None:
    _sign_up(client)
    user_id = _log_in(client).json()["id"]
    response = client.get("/api/me")
    assert response.status_code == 200
    assert response.json() == {"id": user_id, "username": "sara_n"}


def test_fr2_me_without_cookie_gives_401_and_clears_the_cookie(client: TestClient) -> None:
    response = client.get("/api/me")
    assert response.status_code == 401
    assert response.json() == {
        "error": {"code": "not_authenticated", "field": None, "params": None}
    }
    cookie = _set_cookie_header(response).lower()
    assert cookie.startswith('session="";') or cookie.startswith("session=;")
    assert "max-age=0" in cookie
    assert "path=/" in cookie


def test_fr2_me_with_unknown_token_gives_401(client: TestClient) -> None:
    client.cookies.set("session", "not-a-real-token")
    assert client.get("/api/me").status_code == 401


def test_fr2_session_past_30_days_gives_401(
    client: TestClient, fake_clock: FakeClock, db_session: Session
) -> None:
    _sign_up(client)
    _log_in(client)
    fake_clock.advance(timedelta(days=30).total_seconds() - 1)
    assert client.get("/api/me").status_code == 200

    token = client.cookies.get("session")
    fake_clock.advance(1)
    response = client.get("/api/me")
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "not_authenticated"
    # The ended session's row is deleted when it is found.
    assert _hash(token) not in _stored_hashes(db_session)


def test_fr2_log_out_deletes_the_row_and_me_then_gives_401(
    client: TestClient, db_session: Session
) -> None:
    _sign_up(client)
    _log_in(client)
    token = client.cookies.get("session")
    assert _hash(token) in _stored_hashes(db_session)

    response = client.post("/api/auth/logout")
    assert response.status_code == 204
    assert "max-age=0" in _set_cookie_header(response).lower()
    # Only the sign-up session (from another "browser") is left.
    assert _hash(token) not in _stored_hashes(db_session)
    assert len(_sessions(db_session)) == 1

    # Even if the browser kept the old cookie, it no longer works.
    client.cookies.set("session", token)
    assert client.get("/api/me").status_code == 401


def test_fr2_log_out_without_a_session_still_answers_204(client: TestClient) -> None:
    response = client.post("/api/auth/logout")
    assert response.status_code == 204


def test_fr2_log_out_ends_only_this_browser(client: TestClient, app, db_session: Session) -> None:
    _sign_up(client)
    _log_in(client)
    with TestClient(app) as other_browser:
        assert _log_in(other_browser).status_code == 200
        other_token = other_browser.cookies.get("session")
        client.post("/api/auth/logout")
        assert other_browser.get("/api/me").status_code == 200
    assert _hash(other_token) in _stored_hashes(db_session)


def test_fr1_sign_up_logs_the_student_in(client: TestClient, db_session: Session) -> None:
    response = client.post(
        "/api/auth/register",
        json={"username": "ny_bruker", "password": PASSWORD, "confirm_password": PASSWORD},
    )
    assert response.status_code == 201
    assert "httponly" in _set_cookie_header(response).lower()
    me = client.get("/api/me")
    assert me.status_code == 200
    assert me.json()["username"] == "ny_bruker"
    assert len(_sessions(db_session)) == 1


def test_fr1_failed_sign_up_starts_no_session(client: TestClient, db_session: Session) -> None:
    response = client.post(
        "/api/auth/register",
        json={"username": "ny_bruker", "password": "kort", "confirm_password": "kort"},
    )
    assert response.status_code == 422
    assert client.cookies.get("session") is None
    assert _sessions(db_session) == []


def test_nfr7_log_in_never_logs_the_password_or_token(
    client: TestClient, caplog: pytest.LogCaptureFixture
) -> None:
    _sign_up(client)
    with caplog.at_level(logging.DEBUG):
        _log_in(client)
        token = client.cookies.get("session")
        _log_in(client, password="feil-passord")
    assert token
    assert PASSWORD not in caplog.text
    assert "feil-passord" not in caplog.text
    assert token not in caplog.text


def test_ad3_session_migration_adds_only_the_sessions_table(tmp_path: Path) -> None:
    url = f"sqlite:///{tmp_path / 'migrate.db'}"
    config = Config(str(BACKEND_DIR / "alembic.ini"))
    config.set_main_option("sqlalchemy.url", url)
    command.upgrade(config, "0002")
    engine: Engine = create_engine(url)
    try:
        before = set(inspect(engine).get_table_names())
        command.upgrade(config, "0003")
        inspector = inspect(engine)
        assert set(inspector.get_table_names()) - before == {"sessions"}
        columns = {column["name"] for column in inspector.get_columns("sessions")}
        assert columns == {"id", "user_id", "token_hash", "expires_at"}
        foreign_keys = inspector.get_foreign_keys("sessions")
        assert [fk["referred_table"] for fk in foreign_keys] == ["users"]
        unique = inspector.get_unique_constraints("sessions")
        assert [constraint["column_names"] for constraint in unique] == [["token_hash"]]
    finally:
        engine.dispose()
