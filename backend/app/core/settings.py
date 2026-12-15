"""All backend settings, read once from environment variables (AD-13).

Docker Compose passes the optional `.env` file to the backend container, so the
values in `.env` arrive here as environment variables. Every setting has a
working local default, and `.env.example` lists them all.
"""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(case_sensitive=False, extra="ignore")

    # Postgres in the `db` service. The password is a local default, not a secret.
    database_url: str = "postgresql+psycopg://studybuddy:studybuddy@db:5432/studybuddy"

    # Empty or missing key means test mode (NFR-2). Only the OpenRouter adapter
    # (Story 4.1) may use it; it is never logged or returned.
    openrouter_api_key: str = ""

    # Python logging level for the backend, logged to stdout.
    log_level: str = "INFO"


@lru_cache
def get_settings() -> Settings:
    """Return the settings, created once per process. Tests clear the cache."""
    return Settings()
