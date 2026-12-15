"""FastAPI app: core setup plus the small system router (health and mode)."""

import logging
import sys
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, FastAPI
from pydantic import BaseModel

from app.core.errors import ERROR_RESPONSES, register_error_handlers
from app.core.settings import Settings, get_settings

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
    has_key = bool(settings.openrouter_api_key.strip())
    return Mode(ai_mode=has_key and AI_ADAPTER_AVAILABLE)


def configure_logging() -> None:
    logging.basicConfig(
        stream=sys.stdout,
        level=get_settings().log_level.upper(),
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )


def create_app() -> FastAPI:
    app = FastAPI(title="AI Study Buddy API", version="0.1.0", responses=ERROR_RESPONSES)
    register_error_handlers(app)
    app.include_router(system_router)
    return app


configure_logging()
app = create_app()
