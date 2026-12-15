"""The error contract (AD-14): one body shape, codes only, no traces."""

from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel

from app.core.errors import AppError, ErrorCode


class Payload(BaseModel):
    username: str


def _add_test_routes(app: FastAPI) -> None:
    @app.post("/api/_test/body")
    def body_route(payload: Payload) -> dict[str, str]:
        return {"username": payload.username}

    @app.get("/api/_test/query")
    def query_route(limit: int) -> dict[str, int]:
        return {"limit": limit}

    @app.get("/api/_test/crash")
    def crash_route() -> None:
        raise RuntimeError("secret detail /app/core/db.py")

    @app.get("/api/_test/http-401")
    def http_401_route() -> None:
        raise HTTPException(status_code=401)

    @app.get("/api/_test/http-503")
    def http_503_route() -> None:
        raise HTTPException(status_code=503)

    @app.get("/api/_test/app-error")
    def app_error_route() -> None:
        raise AppError(ErrorCode.NOT_AUTHENTICATED, 401)


def _assert_error_shape(body: dict) -> None:
    assert set(body) == {"error"}
    assert set(body["error"]) == {"code", "field", "params"}


def test_ad14_validation_error_in_body_gives_invalid_input_with_field(
    app: FastAPI, client: TestClient
) -> None:
    _add_test_routes(app)
    response = client.post("/api/_test/body", json={})
    assert response.status_code == 422
    assert response.json() == {
        "error": {"code": "invalid_input", "field": "username", "params": None}
    }


def test_ad14_validation_error_in_query_gives_invalid_input_with_field(
    app: FastAPI, client: TestClient
) -> None:
    _add_test_routes(app)
    response = client.get("/api/_test/query", params={"limit": "many"})
    assert response.status_code == 422
    assert response.json()["error"] == {"code": "invalid_input", "field": "limit", "params": None}


def test_ad14_malformed_json_gives_invalid_input(app: FastAPI, client: TestClient) -> None:
    _add_test_routes(app)
    response = client.post(
        "/api/_test/body", content=b"{not json", headers={"content-type": "application/json"}
    )
    assert response.status_code == 422
    _assert_error_shape(response.json())
    assert response.json()["error"]["code"] == "invalid_input"


def test_ad14_unknown_route_gives_not_found(client: TestClient) -> None:
    response = client.get("/api/nope")
    assert response.status_code == 404
    assert response.json() == {"error": {"code": "not_found", "field": None, "params": None}}


def test_ad14_wrong_method_gives_not_found_code(client: TestClient) -> None:
    response = client.post("/api/health")
    assert response.status_code == 405
    assert response.json()["error"]["code"] == "not_found"
    assert response.headers["allow"] == "GET"


def test_ad14_app_error_uses_its_code_and_status(app: FastAPI, client: TestClient) -> None:
    _add_test_routes(app)
    response = client.get("/api/_test/app-error")
    assert response.status_code == 401
    assert response.json() == {
        "error": {"code": "not_authenticated", "field": None, "params": None}
    }


def test_ad14_unhandled_exception_gives_server_error_without_trace(
    app: FastAPI, client: TestClient, caplog
) -> None:
    _add_test_routes(app)
    response = client.get("/api/_test/crash")
    assert response.status_code == 500
    assert response.json() == {"error": {"code": "server_error", "field": None, "params": None}}
    assert "secret detail" not in response.text
    assert "Traceback" not in response.text
    assert "secret detail" in caplog.text  # logged to stdout for `docker compose logs`


def test_ad14_error_codes_are_in_openapi_schema(app: FastAPI) -> None:
    schema = app.openapi()["components"]["schemas"]
    assert set(schema["ErrorCode"]["enum"]) == {code.value for code in ErrorCode}
    assert "ErrorResponse" in schema


def test_ad14_http_exception_401_gives_not_authenticated(app: FastAPI, client: TestClient) -> None:
    _add_test_routes(app)
    response = client.get("/api/_test/http-401")
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "not_authenticated"


def test_ad14_http_exception_503_gives_server_error(app: FastAPI, client: TestClient) -> None:
    _add_test_routes(app)
    response = client.get("/api/_test/http-503")
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "server_error"
