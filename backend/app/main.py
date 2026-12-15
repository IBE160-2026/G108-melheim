"""FastAPI app: core setup plus the small system router (health and mode)."""

from typing import Annotated, Literal

from fastapi import APIRouter, Depends, FastAPI
from pydantic import BaseModel

from app.core.errors import ERROR_RESPONSES, register_error_handlers
from app.core.logging import configure_logging
from app.core.settings import Settings, get_settings
from app.modules.identity.routes import me_router
from app.modules.identity.routes import router as identity_router
from app.modules.study_sets.routes import router as study_sets_router

# Story 4.1 adds the OpenRouter adapter. Until then AI mode is never on,
# even when a key is set.
AI_ADAPTER_AVAILABLE = False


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
    has_key = bool(settings.openrouter_api_key.get_secret_value().strip())
    return Mode(ai_mode=has_key and AI_ADAPTER_AVAILABLE)


def create_app() -> FastAPI:
    # Docs and schema also live under /api, like every other backend route (AD-1).
    app = FastAPI(
        title="AI Study Buddy API",
        version="0.1.0",
        responses=ERROR_RESPONSES,
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
    )
    register_error_handlers(app)
    app.include_router(system_router)
    app.include_router(identity_router)
    app.include_router(me_router)
    app.include_router(study_sets_router)
    return app


configure_logging()
app = create_app()
