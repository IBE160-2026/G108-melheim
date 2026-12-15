"""Logging setup shared by the app and the seed: stdout, level from LOG_LEVEL."""

import logging
import sys

from app.core.settings import get_settings


def configure_logging() -> None:
    logging.basicConfig(
        stream=sys.stdout,
        level=get_settings().log_level,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )
