"""FastAPI app: core setup plus the small system router (health and mode)."""

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, FastAPI, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from app.core.db import get_session_factory
from app.core.errors import (
    ERROR_RESPONSES,
    ErrorCode,
    ErrorDetail,
    ErrorResponse,
    register_error_handlers,
)
from app.core.logging import configure_logging
from app.core.settings import Settings, get_settings
from app.modules.generation import service as generation
from app.modules.identity.routes import me_router
from app.modules.identity.routes import router as identity_router
from app.modules.notes.service import MAX_UPLOAD_BYTES
from app.modules.practice.routes import router as practice_router
from app.modules.progress.routes import router as progress_router
from app.modules.study_sets import service as study_sets
from app.modules.study_sets.routes import router as study_sets_router

logger = logging.getLogger(__name__)


class Health(BaseModel):
    status: Literal["ok"]


class Mode(BaseModel):
    ai_mode: bool


system_router = APIRouter(prefix="/api", tags=["system"])


@system_router.get("/health")
def health() -> Health:
    return Health(status="ok")


@system_router.get("/mode")
def mode(settings: Annotated[Settings, Depends(get_settings)]) -> Mode:
    return Mode(ai_mode=generation.ai_mode_on(settings))


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """On start, finish study sets a stopped backend left in `making` (AD-5)."""
    factory = app.dependency_overrides.get(get_session_factory, get_session_factory)()
    settings = app.dependency_overrides.get(get_settings, get_settings)()
    try:
        found = study_sets.recover_making(factory, generation.has_key(settings))
        if found:
            logger.info("Finished %d study sets left in making", found)
    except Exception:
        # A missing table or database must not stop the site from starting.
        logger.exception("Could not finish study sets left in making")
    yield


# The file limit plus room for the other form fields (a 15 000 word text is under 200 KB).
MAX_REQUEST_BYTES = MAX_UPLOAD_BYTES + 1024 * 1024


async def refuse_huge_uploads(request: Request, call_next):
    """Refuse an upload far over the limit before the form is parsed, so it is never
    spooled to disk (NFR-7). The exact 10 MB check on the file itself is in `notes`."""
    if request.method == "POST" and request.url.path == "/api/study-sets":
        length = request.headers.get("content-length", "")
        if length.isdigit() and int(length) > MAX_REQUEST_BYTES:
            body = ErrorResponse(error=ErrorDetail(code=ErrorCode.FILE_TOO_LARGE, field="file"))
            return JSONResponse(status_code=413, content=body.model_dump(mode="json"))
        response = await call_next(request)
        if response.status_code == 400:
            # The form parser refuses a text field over 1 MB with a plain 400. Only the pasted
            # text can be that large (a file part has no such limit), and it is far over the
            # 15 000-word limit, so it gets that error.
            body = ErrorResponse(error=ErrorDetail(code=ErrorCode.TEXT_TOO_LONG, field="text"))
            return JSONResponse(status_code=422, content=body.model_dump(mode="json"))
        return response
    return await call_next(request)


def create_app() -> FastAPI:
    # Docs and schema also live under /api, like every other backend route (AD-1).
    app = FastAPI(
        title="AI Study Buddy API",
        version="0.1.0",
        responses=ERROR_RESPONSES,
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )
    register_error_handlers(app)
    app.middleware("http")(refuse_huge_uploads)
    app.include_router(system_router)
    app.include_router(identity_router)
    app.include_router(me_router)
    app.include_router(study_sets_router)
    app.include_router(practice_router)
    app.include_router(progress_router)
    return app


configure_logging()
app = create_app()
