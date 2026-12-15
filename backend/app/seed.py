"""Idempotent seed data, run on every backend start after the migrations (FR-3, AD-9).

Creates the test user and, when that user has no ready study set, one sample set made by test
mode from a sample notes PDF through the same save path as the background job, with cause
`sample`. No key and no network are used. The username and password are made up and are
also given in the README.

If the test user deleted every set, the next start makes the sample set again (never a
second one while any set exists). That also repairs a start that stopped half way.
"""

import logging
from pathlib import Path

from sqlalchemy.orm import Session, sessionmaker

from app.core.db import get_session_factory
from app.core.errors import AppError, ErrorCode
from app.core.logging import configure_logging
from app.core.settings import get_settings
from app.modules.identity import repo as identity_repo
from app.modules.identity import service as identity
from app.modules.identity.models import User
from app.modules.study_sets import service as study_sets
from app.modules.study_sets.service import Upload

logger = logging.getLogger(__name__)

# Made-up credentials for local testing, the same as in the README (NFR-2).
TEST_USERNAME = "testbruker"
TEST_PASSWORD = "testpassord"  # noqa: S105

SAMPLE_FILE = "notat-nb.pdf"
SAMPLE_NAME = "Eksempel: fornybar energi i Norge"
SAMPLE_LANG = "nb"


def _test_user(factory: sessionmaker[Session]) -> User | None:
    """The test user, created if missing. None if it already exists."""
    with factory() as db:
        try:
            return identity.register(db, TEST_USERNAME, TEST_PASSWORD, TEST_PASSWORD)
        except AppError as error:
            if error.code != ErrorCode.USERNAME_TAKEN:
                raise
            return None


def run(factory: sessionmaker[Session], sample_dir: Path) -> None:
    """Make the test user and its sample set if they are missing. Safe to run again."""
    user = _test_user(factory)
    with factory() as db:
        found = identity_repo.find_user_by_key(db, identity.username_key(TEST_USERNAME))
    if found is None:
        raise RuntimeError("The test user is missing after the seed")
    with factory() as db:
        has_sets = study_sets.count_sets(db, found.id) > 0
    if has_sets:
        logger.info("Seed: test user %s and its study set exist", "created" if user else "found")
        return
    try:
        data = (sample_dir / SAMPLE_FILE).read_bytes()
    except OSError:
        # A missing mount must not stop the site from starting: log it and go on.
        logger.exception("Seed: cannot read %s in %s; no sample set made", SAMPLE_FILE, sample_dir)
        return
    try:
        study_sets.create_ready_set(
            factory, found.id, SAMPLE_NAME, SAMPLE_LANG, Upload(SAMPLE_FILE, data), "sample"
        )
    except Exception:
        # Sample data is optional: a failure must not stop the site from starting.
        logger.exception("Seed: the sample study set could not be made")
        return
    logger.info("Seed: made the sample study set for the test user")


def main() -> None:
    configure_logging()
    run(get_session_factory(), Path(get_settings().sample_notes_dir))


if __name__ == "__main__":
    main()
