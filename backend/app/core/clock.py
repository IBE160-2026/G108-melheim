"""The only source of time in the backend (AD-15).

Call these through the module, `from app.core import clock; clock.now()`, so the
`fake_clock` test fixture can replace them.
"""

import time
from datetime import UTC, date, datetime
from zoneinfo import ZoneInfo

OSLO = ZoneInfo("Europe/Oslo")


def now() -> datetime:
    """Current time as a timezone-aware UTC datetime."""
    return datetime.now(UTC)


def monotonic() -> float:
    """Seconds from a clock that never goes backwards, for time budgets."""
    return time.monotonic()


def sleep(seconds: float) -> None:
    """Wait. Here so tests can replace it and a retry wait never slows them down."""
    time.sleep(seconds)


def oslo_today() -> date:
    """Today's date in Europe/Oslo, derived from `now()`."""
    return now().astimezone(OSLO).date()
