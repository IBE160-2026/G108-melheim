"""Core plumbing: test database, clock, migrations and the exported schema (AD-15)."""

from datetime import UTC, date, datetime, timedelta, timezone
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from alembic.script import ScriptDirectory
from sqlalchemy import Column, Engine, Integer, MetaData, Table, insert, select, text

from app.core import clock
from app.core.db import UtcDateTime
from app.export_openapi import render_openapi
from tests.conftest import REPO_ROOT, FakeClock

BACKEND_DIR = Path(__file__).resolve().parents[1]


def _alembic_config() -> Config:
    return Config(str(BACKEND_DIR / "alembic.ini"))


def test_ad15_sqlite_test_database_has_foreign_keys_on(engine: Engine) -> None:
    with engine.connect() as connection:
        assert connection.execute(text("PRAGMA foreign_keys")).scalar() == 1


def test_ad15_exactly_one_alembic_head() -> None:
    heads = ScriptDirectory.from_config(_alembic_config()).get_heads()
    assert len(heads) == 1


def test_ad15_fake_clock_controls_now_and_oslo_today(fake_clock: FakeClock) -> None:
    fake_clock.set(datetime(2026, 3, 28, 23, 30, tzinfo=UTC))
    assert clock.now() == datetime(2026, 3, 28, 23, 30, tzinfo=UTC)
    # 23:30 UTC is 00:30 the next day in Oslo (CET, UTC+1).
    assert clock.oslo_today() == date(2026, 3, 29)


def test_ad15_fake_clock_controls_monotonic(fake_clock: FakeClock) -> None:
    start = clock.monotonic()
    fake_clock.advance(90)
    assert clock.monotonic() - start == 90


def test_ad15_real_clock_is_utc_aware() -> None:
    assert clock.now().tzinfo is UTC


def test_ad14_committed_openapi_json_matches_fresh_export() -> None:
    committed = REPO_ROOT / "frontend" / "src" / "lib" / "api" / "openapi.json"
    assert committed.read_text(encoding="utf-8") == render_openapi(), (
        "Run `python -m app.export_openapi ../frontend/src/lib/api/openapi.json` "
        "and `npm run gen:api` in frontend/."
    )


def test_ad15_migrations_upgrade_to_head_on_sqlite(tmp_path: Path) -> None:
    config = _alembic_config()
    config.set_main_option("sqlalchemy.url", f"sqlite:///{tmp_path / 'migrate.db'}")
    command.upgrade(config, "head")


def test_ad15_utc_datetime_stores_and_reads_utc(engine: Engine) -> None:
    table = Table(
        "utc_check",
        MetaData(),
        Column("id", Integer, primary_key=True),
        Column("at", UtcDateTime, nullable=True),
    )
    table.create(engine)
    oslo_winter = timezone(timedelta(hours=1))
    with engine.begin() as connection:
        connection.execute(
            insert(table),
            [
                {"id": 1, "at": datetime(2026, 12, 1, 10, 0, tzinfo=oslo_winter)},
                {"id": 2, "at": None},
            ],
        )
        rows = dict(connection.execute(select(table.c.id, table.c.at)).all())
        assert rows[1] == datetime(2026, 12, 1, 9, 0, tzinfo=UTC)
        assert rows[1].tzinfo is UTC
        assert rows[2] is None
        with pytest.raises(Exception, match="timezone-aware"):
            connection.execute(insert(table), {"id": 3, "at": datetime(2026, 12, 1, 10, 0)})
