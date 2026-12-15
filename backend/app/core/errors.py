"""The error contract (AD-14).

Every 4xx/5xx body is `{"error": {"code", "field", "params"}}`. The backend
sends only codes; the frontend (`src/lib/errors.ts`) owns the Norwegian texts.
"""

import logging
from enum import StrEnum

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.cookies import clear_session_cookie

logger = logging.getLogger(__name__)


class ErrorCode(StrEnum):
    """Every error code the API can return. Add new codes here (and a text in
    the frontend's `src/lib/errors.ts`, or its type check fails)."""

    INVALID_INPUT = "invalid_input"
    USERNAME_TAKEN = "username_taken"
    USERNAME_INVALID = "username_invalid"
    PASSWORD_TOO_SHORT = "password_too_short"
    PASSWORD_TOO_LONG = "password_too_long"
    PASSWORDS_DIFFER = "passwords_differ"
    INVALID_CREDENTIALS = "invalid_credentials"
    NOT_FOUND = "not_found"
    TEXT_EMPTY = "text_empty"
    TEXT_TOO_LONG = "text_too_long"
    NAME_TOO_LONG = "name_too_long"
    NO_ITEMS = "no_items"
    FILE_TOO_LARGE = "file_too_large"
    TOO_MANY_PAGES = "too_many_pages"
    NOT_PDF = "not_pdf"
    PDF_ENCRYPTED = "pdf_encrypted"
    PDF_DAMAGED = "pdf_damaged"
    PDF_NO_TEXT = "pdf_no_text"
    NO_FILE = "no_file"
    SET_NOT_READY = "set_not_ready"
    ANSWERS_MISMATCH = "answers_mismatch"
    NOT_AUTHENTICATED = "not_authenticated"
    SERVER_ERROR = "server_error"


class ErrorDetail(BaseModel):
    code: ErrorCode
    field: str | None = None
    params: dict[str, float] | None = None


class ErrorResponse(BaseModel):
    error: ErrorDetail


class AppError(Exception):
    """Raise this from a route or service to answer with an error code."""

    def __init__(
        self,
        code: ErrorCode,
        status_code: int,
        field: str | None = None,
        params: dict[str, float] | None = None,
    ) -> None:
        super().__init__(code.value)
        self.code = code
        self.status_code = status_code
        self.field = field
        self.params = params


# Documented on every route, so the generated frontend types know the body.
ERROR_RESPONSES: dict[int | str, dict] = {
    "4XX": {"model": ErrorResponse, "description": "Client error"},
    "5XX": {"model": ErrorResponse, "description": "Server error"},
}

_BODY_SECTIONS = {"body", "query", "path", "header", "cookie"}


def _error_response(
    status_code: int,
    code: ErrorCode,
    field: str | None = None,
    params: dict[str, float] | None = None,
) -> JSONResponse:
    body = ErrorResponse(error=ErrorDetail(code=code, field=field, params=params))
    response = JSONResponse(status_code=status_code, content=body.model_dump(mode="json"))
    if code == ErrorCode.NOT_AUTHENTICATED:
        # AD-11: a missing or ended session also clears the cookie, so a stale
        # cookie cannot keep a browser in a redirect loop. Not for a wrong
        # password (invalid_credentials): that must not log anyone out.
        clear_session_cookie(response)
    return response


def _field_from_validation(exc: RequestValidationError) -> str | None:
    """Name of the first field that failed, e.g. ("body", "username") -> "username"."""
    for error in exc.errors():
        names = [str(part) for part in error.get("loc", ()) if part not in _BODY_SECTIONS]
        names = [name for name in names if not name.isdigit()]
        if names:
            return names[-1]
    return None


def _code_for_http_status(status_code: int) -> ErrorCode:
    if status_code in (404, 405):
        return ErrorCode.NOT_FOUND
    if status_code == 401:
        return ErrorCode.NOT_AUTHENTICATED
    if status_code == 413:
        return ErrorCode.FILE_TOO_LARGE
    if status_code >= 500:
        return ErrorCode.SERVER_ERROR
    return ErrorCode.INVALID_INPUT


def register_error_handlers(app: FastAPI) -> None:
    """Install the one place that turns exceptions into error bodies."""

    @app.exception_handler(AppError)
    def _app_error(_request: Request, exc: AppError) -> JSONResponse:
        return _error_response(exc.status_code, exc.code, exc.field, exc.params)

    @app.exception_handler(RequestValidationError)
    def _validation_error(_request: Request, exc: RequestValidationError) -> JSONResponse:
        return _error_response(422, ErrorCode.INVALID_INPUT, _field_from_validation(exc))

    @app.exception_handler(StarletteHTTPException)
    def _http_error(_request: Request, exc: StarletteHTTPException) -> JSONResponse:
        response = _error_response(exc.status_code, _code_for_http_status(exc.status_code))
        # Keep headers such as `Allow` (405) or `WWW-Authenticate` (401).
        for name, value in (exc.headers or {}).items():
            response.headers[name] = value
        return response

    @app.exception_handler(Exception)
    def _unhandled_error(request: Request, exc: Exception) -> JSONResponse:
        # The trace goes to the log (stdout), never to the client. exc_info must be
        # passed explicitly: the handler runs outside the original `except` block.
        logger.error("Unhandled error on %s %s", request.method, request.url.path, exc_info=exc)
        return _error_response(500, ErrorCode.SERVER_ERROR)
