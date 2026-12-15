"""Sign-up (Story 1.3): FR-1 rules, NFR-6 no email, NFR-7 bcrypt hash only."""

import logging
import uuid
from datetime import UTC, datetime
from pathlib import Path

import bcrypt
import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import Engine, create_engine, inspect, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import ErrorCode
from app.modules.identity import service
from app.modules.identity.models import User
from tests.conftest import FakeClock

BACKEND_DIR = Path(__file__).resolve().parents[1]
URL = "/api/auth/register"
GOOD_PASSWORD = "hemmelig1"


def _register(
    client: TestClient,
    username: str = "sara_n",
    password: str = GOOD_PASSWORD,
    confirm_password: str | None = None,
):
    return client.post(
        URL,
        json={
            "username": username,
            "password": password,
            "confirm_password": password if confirm_password is None else confirm_password,
        },
    )


def _assert_error(response, status_code: int, code: str, field: str) -> None:
    assert response.status_code == status_code, response.text
    assert response.json() == {"error": {"code": code, "field": field, "params": None}}


def _users(db_session: Session) -> list[User]:
    return list(db_session.scalars(select(User)))


def test_fr1_valid_sign_up_returns_201_with_me(client: TestClient, db_session: Session) -> None:
    response = _register(client)
    assert response.status_code == 201
    body = response.json()
    assert set(body) == {"id", "username"}
    assert body["username"] == "sara_n"
    assert uuid.UUID(body["id"]).version == 4
    assert [user.username for user in _users(db_session)] == ["sara_n"]


def test_nfr7_only_a_bcrypt_hash_is_stored(client: TestClient, db_session: Session) -> None:
    _register(client)
    (user,) = _users(db_session)
    assert user.password_hash != GOOD_PASSWORD
    assert GOOD_PASSWORD not in user.password_hash
    assert user.password_hash.startswith("$2b$")
    assert bcrypt.checkpw(GOOD_PASSWORD.encode(), user.password_hash.encode())


def test_nfr6_no_email_is_asked_for_or_stored(client: TestClient, engine: Engine) -> None:
    columns = {column["name"] for column in inspect(engine).get_columns("users")}
    assert columns == {"id", "username", "username_key", "password_hash", "created_at"}
    schema = client.get("/api/openapi.json").json()["components"]["schemas"]["RegisterIn"]
    assert set(schema["properties"]) == {"username", "password", "confirm_password"}


def test_fr1_created_at_is_utc_from_the_clock(
    client: TestClient, db_session: Session, fake_clock: FakeClock
) -> None:
    fake_clock.set(datetime(2026, 12, 1, 9, 30, tzinfo=UTC))
    _register(client)
    (user,) = _users(db_session)
    assert user.created_at == datetime(2026, 12, 1, 9, 30, tzinfo=UTC)
    assert user.created_at.tzinfo is UTC


def test_fr1_username_is_unique_ignoring_case(client: TestClient, db_session: Session) -> None:
    assert _register(client, "Ola").status_code == 201
    _assert_error(_register(client, "ola"), 409, "username_taken", "username")
    _assert_error(_register(client, "OLA"), 409, "username_taken", "username")
    assert len(_users(db_session)) == 1


def test_fr1_surrounding_spaces_are_trimmed(client: TestClient, db_session: Session) -> None:
    response = _register(client, "  sara_n \t")
    assert response.status_code == 201
    assert response.json()["username"] == "sara_n"
    _assert_error(_register(client, "sara_n "), 409, "username_taken", "username")


def test_fr1_norwegian_letters_are_accepted(client: TestClient) -> None:
    response = _register(client, "Øystein")
    assert response.status_code == 201
    assert response.json()["username"] == "Øystein"
    assert _register(client, "Åse-Mari_Bø").status_code == 201


def test_fr1_decomposed_aa_counts_as_the_same_letter(client: TestClient) -> None:
    # "å" typed as "a" + combining ring (NFD) is stored as one letter (NFC).
    response = _register(client, "Kåre")
    assert response.status_code == 201
    assert response.json()["username"] == "Kåre"
    _assert_error(_register(client, "kåre"), 409, "username_taken", "username")


@pytest.mark.parametrize(
    "username",
    [
        "Юрий",  # non-Latin letters
        "ab",  # too short
        "a" * 31,  # too long
        "",  # empty
        "   ",  # only spaces
        "sara n",  # space inside
        "René",  # accented letter outside the rule
        "sara@n",  # other symbol
        "x" * 1000,  # very long
    ],
)
def test_fr1_invalid_username_is_refused(client: TestClient, username: str) -> None:
    _assert_error(_register(client, username), 422, "username_invalid", "username")


def test_fr1_username_of_3_and_30_characters_is_accepted(client: TestClient) -> None:
    assert _register(client, "abc").status_code == 201
    assert _register(client, "b" * 30).status_code == 201


def test_fr1_password_needs_at_least_8_characters(client: TestClient) -> None:
    _assert_error(_register(client, password="1234567"), 422, "password_too_short", "password")
    _assert_error(_register(client, password=""), 422, "password_too_short", "password")
    assert _register(client, password="12345678").status_code == 201


def test_fr1_password_limit_is_72_utf8_bytes_with_aeoeaa(client: TestClient) -> None:
    # 36 × "æ" is 72 bytes (allowed); 37 × "æ" is 74 bytes but only 37 characters.
    assert _register(client, "first", password="æ" * 36).status_code == 201
    _assert_error(
        _register(client, "second", password="æ" * 37), 422, "password_too_long", "password"
    )
    _assert_error(
        _register(client, "third", password="ø" * 30 + "å" * 6 + "x"),
        422,
        "password_too_long",
        "password",
    )
    assert _register(client, "fourth", password="a" * 72).status_code == 201
    _assert_error(
        _register(client, "fifth", password="a" * 73), 422, "password_too_long", "password"
    )


def test_fr1_passwords_must_be_equal(client: TestClient, db_session: Session) -> None:
    response = _register(client, password=GOOD_PASSWORD, confirm_password="hemmelig2")
    _assert_error(response, 422, "passwords_differ", "confirm_password")
    assert _users(db_session) == []


def test_fr1_checks_follow_the_field_order(client: TestClient) -> None:
    # Empty form: the first field with a problem is the username.
    _assert_error(_register(client, "", "", ""), 422, "username_invalid", "username")
    # Good username, short and different passwords: the password field comes first.
    _assert_error(
        _register(client, "sara_n", "kort", "annet"), 422, "password_too_short", "password"
    )


@pytest.mark.parametrize("missing", ["username", "password", "confirm_password"])
def test_fr1_missing_field_gives_invalid_input_with_field(client: TestClient, missing: str) -> None:
    body = {"username": "sara_n", "password": GOOD_PASSWORD, "confirm_password": GOOD_PASSWORD}
    del body[missing]
    _assert_error(client.post(URL, json=body), 422, "invalid_input", missing)


def test_fr1_wrong_type_gives_invalid_input(client: TestClient) -> None:
    body = {"username": 42, "password": GOOD_PASSWORD, "confirm_password": GOOD_PASSWORD}
    _assert_error(client.post(URL, json=body), 422, "invalid_input", "username")


def test_fr1_huge_input_gets_the_rule_codes(client: TestClient) -> None:
    _assert_error(_register(client, "u" * 5000), 422, "username_invalid", "username")
    _assert_error(_register(client, password="p" * 5000), 422, "password_too_long", "password")


def test_fr1_password_is_nfc_normalized_before_hashing(
    client: TestClient, db_session: Session
) -> None:
    # "å" as a + combining ring (NFD) in one field and as one letter in the other.
    response = _register(client, password="passåord1", confirm_password="passåord1")
    assert response.status_code == 201
    (user,) = _users(db_session)
    assert bcrypt.checkpw("passåord1".encode(), user.password_hash.encode())


def test_nfr7_password_and_hash_never_reach_the_log(
    client: TestClient, db_session: Session, caplog: pytest.LogCaptureFixture
) -> None:
    caplog.set_level(logging.DEBUG)
    _register(client, password="hemmelig-logg-1")
    (user,) = _users(db_session)
    assert "Account created" in caplog.text
    assert "hemmelig-logg-1" not in caplog.text
    assert user.password_hash not in caplog.text


def test_nfr11_other_integrity_errors_are_not_reported_as_taken(
    db_session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    def broken_add(_db: Session, _user: User) -> None:
        raise IntegrityError("INSERT", {}, Exception("NOT NULL constraint failed: users.x"))

    monkeypatch.setattr(service.repo, "add_user", broken_add)
    with pytest.raises(IntegrityError):
        service.register(db_session, "sara_n", GOOD_PASSWORD, GOOD_PASSWORD)


def test_nfr11_body_that_is_not_json_gives_invalid_input(client: TestClient) -> None:
    response = client.post(URL, content=b"not json", headers={"Content-Type": "application/json"})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_input"


def test_fr1_race_on_the_unique_key_gives_username_taken(
    db_session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    # Simulates two sign-ups at once: the existence check misses the row the
    # other request just wrote, so the unique key must catch it (readiness N3).
    assert service.register(db_session, "Ola", GOOD_PASSWORD, GOOD_PASSWORD).username == "Ola"
    monkeypatch.setattr(service.repo, "username_key_exists", lambda _db, _key: False)
    with pytest.raises(service.AppError) as caught:
        service.register(db_session, "OLA", GOOD_PASSWORD, GOOD_PASSWORD)
    assert caught.value.code is ErrorCode.USERNAME_TAKEN
    assert caught.value.status_code == 409
    assert caught.value.field == "username"
    assert len(_users(db_session)) == 1


def test_ad3_first_migrations_create_only_the_users_table(tmp_path: Path) -> None:
    url = f"sqlite:///{tmp_path / 'migrate.db'}"
    config = Config(str(BACKEND_DIR / "alembic.ini"))
    config.set_main_option("sqlalchemy.url", url)
    # Up to the users migration; Story 1.4 adds sessions in 0003.
    command.upgrade(config, "0002")
    engine = create_engine(url)
    try:
        inspector = inspect(engine)
        assert set(inspector.get_table_names()) == {"alembic_version", "users"}
        columns = {column["name"]: column for column in inspector.get_columns("users")}
        assert set(columns) == {"id", "username", "username_key", "password_hash", "created_at"}
        unique = inspector.get_unique_constraints("users")
        assert [constraint["column_names"] for constraint in unique] == [["username_key"]]
    finally:
        engine.dispose()
