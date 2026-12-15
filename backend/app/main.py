"""FastAPI app: core setup plus the small system router (health and mode)."""

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, FastAPI
from pydantic import BaseModel

from app.core.db import get_session_factory
from app.core.errors import ERROR_RESPONSES, register_error_handlers
from app.core.logging import configure_logging
from app.core.settings import Settings, get_settings
from app.modules.generation import service as generation
from app.modules.identity.routes import me_router
from app.modules.identity.routes import router as identity_router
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
    app.include_router(system_router)
    app.include_router(identity_router)
    app.include_router(me_router)
    app.include_router(study_sets_router)
    return app


configure_logging()
app = create_app()
