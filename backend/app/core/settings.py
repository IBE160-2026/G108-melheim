"""All backend settings, read once from environment variables (AD-13).

Docker Compose passes the optional `.env` file to the backend container, so the
values in `.env` arrive here as environment variables. Every setting has a
working local default, and `.env.example` lists them all.
"""

from functools import lru_cache
from typing import Literal

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # env_ignore_empty: `DATABASE_URL=` in .env keeps the default instead of breaking.
    model_config = SettingsConfigDict(case_sensitive=False, extra="ignore", env_ignore_empty=True)

    # Postgres in the `db` service. The password is a local default, not a secret.
    database_url: str = "postgresql+psycopg://studybuddy:studybuddy@db:5432/studybuddy"

    # Empty or missing key means test mode (NFR-2). Only the OpenRouter adapter
    # (Story 4.1) may use it; it is never logged or returned.
    # SecretStr keeps it out of repr() and logs; read with .get_secret_value().
    openrouter_api_key: SecretStr = SecretStr("")

    # The OpenRouter model for AI mode (FR-16). Only a setting; the privacy and schema
    # parameters of the request are constants in code (AD-8).
    openrouter_model: str = Field(default="openai/gpt-6-luna", max_length=100)

    # Optional second model, used only for the one retry after a time-out, 408, 429 or 5xx
    # (FR-16 Could). Empty means the retry uses the same model.
    openrouter_backup_model: str = Field(default="", max_length=100)

    # Folder with the sample notes the seed reads (mounted read-only by Compose).
    sample_notes_dir: str = "/sample-notes"

    # Python logging level for the backend, logged to stdout.
    log_level: Literal["DEBUG", "INFO", "WARNING", "ERROR"] = "INFO"


@lru_cache
def get_settings() -> Settings:
    """Return the settings, created once per process. Tests clear the cache."""
    return Settings()
