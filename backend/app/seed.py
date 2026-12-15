"""Idempotent seed data, run on every backend start after the migrations.

Nothing to seed yet. Epic 2 adds the test user and the sample study set.
"""

import logging

from app.core.logging import configure_logging

logger = logging.getLogger(__name__)


def main() -> None:
    configure_logging()
    logger.info("Seed: nothing to seed yet")


if __name__ == "__main__":
    main()
