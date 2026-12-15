"""System router: health and mode (NFR-1, NFR-2, NFR-3, AD-13)."""

from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from pytest_socket import SocketBlockedError

from app.core.settings import Settings, get_settings
from tests.conftest import REPO_ROOT


def _env_example() -> Path:
    return REPO_ROOT / ".env.example"


def _env_example_values() -> dict[str, str]:
    values: dict[str, str] = {}
    for raw in _env_example().read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        key, _, value = line.partition("=")
        values[key.strip()] = value.strip()
    return values


def test_nfr1_health_returns_200_ok(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_nfr2_mode_without_key_is_test_mode(client: TestClient) -> None:
    response = client.get("/api/mode")
    assert response.status_code == 200
    assert response.json() == {"ai_mode": False}


def test_nfr2_mode_with_key_stays_test_mode_until_story_4_1(app, client: TestClient) -> None:
    app.dependency_overrides[get_settings] = lambda: Settings(openrouter_api_key="sk-or-v1-x")
    response = client.get("/api/mode")
    assert response.json() == {"ai_mode": False}


def test_nfr2_env_example_lists_every_setting() -> None:
    listed = {key.lower() for key in _env_example_values()}
    assert listed == set(Settings.model_fields)


def test_nfr2_env_example_has_empty_key_with_format_comment() -> None:
    assert _env_example_values()["OPENROUTER_API_KEY"] == ""
    assert "sk-or-v1-" in _env_example().read_text(encoding="utf-8")


def test_nfr2_nfr3_env_example_copied_unchanged_gives_test_mode_without_network(
    app, client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    for key, value in _env_example_values().items():
        monkeypatch.setenv(key, value)
    settings_from_example = Settings()
    app.dependency_overrides[get_settings] = lambda: settings_from_example

    response = client.get("/api/mode")

    assert response.status_code == 200
    assert response.json() == {"ai_mode": False}


def test_nfr3_network_is_blocked_in_tests() -> None:
    import socket

    with pytest.raises(SocketBlockedError):
        socket.socket(socket.AF_INET, socket.SOCK_STREAM)


def test_nfr2_key_never_shows_in_settings_repr() -> None:
    settings = Settings(openrouter_api_key="sk-or-v1-secret")
    assert "sk-or-v1-secret" not in repr(settings)
    assert settings.openrouter_api_key.get_secret_value() == "sk-or-v1-secret"


def test_nfr2_empty_database_url_in_env_keeps_default(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DATABASE_URL", "")
    assert Settings().database_url == Settings.model_fields["database_url"].default


def test_nfr1_docs_and_schema_are_under_api(client: TestClient) -> None:
    assert client.get("/api/openapi.json").status_code == 200
    assert client.get("/openapi.json").status_code == 404
