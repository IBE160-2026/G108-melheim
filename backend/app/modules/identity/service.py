"""Sign-up rules (FR-1, NFR-6, NFR-7).

Checks run in the order of the form's fields and stop at the first error, so
the screen can put one message under the field it belongs to.
"""

import logging
import re
import unicodedata

import bcrypt
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core import clock
from app.core.errors import AppError, ErrorCode
from app.modules.identity import repo
from app.modules.identity.models import User

logger = logging.getLogger(__name__)

# Letters a–z, æ, ø, å (both cases), digits, "-" and "_"; 3 to 30 characters.
USERNAME_PATTERN = re.compile(r"[A-Za-z0-9ÆØÅæøå_-]{3,30}")
PASSWORD_MIN_CHARS = 8
# bcrypt only reads the first 72 bytes, so longer passwords are refused.
PASSWORD_MAX_BYTES = 72


def normalize_username(raw: str) -> str:
    """Trim surrounding spaces and use one Unicode form, so «å» typed as
    a + ring counts as the same letter."""
    return unicodedata.normalize("NFC", raw).strip()


def username_key(username: str) -> str:
    return username.casefold()


def _invalid(code: ErrorCode, field: str, status_code: int = 422) -> AppError:
    return AppError(code, status_code, field=field)


def normalize_password(raw: str) -> str:
    """One Unicode form, so «å» typed as a + ring on one device and as one
    letter on another gives the same hash. Log-in (Story 1.4) must use this too."""
    return unicodedata.normalize("NFC", raw)


def register(db: Session, raw_username: str, password: str, confirm_password: str) -> User:
    """Create an account, or raise AppError with the code and field of the first problem."""
    username = normalize_username(raw_username)
    password = normalize_password(password)
    confirm_password = normalize_password(confirm_password)
    if USERNAME_PATTERN.fullmatch(username) is None:
        raise _invalid(ErrorCode.USERNAME_INVALID, "username")
    key = username_key(username)
    if repo.username_key_exists(db, key):
        raise _invalid(ErrorCode.USERNAME_TAKEN, "username", 409)

    if len(password) < PASSWORD_MIN_CHARS:
        raise _invalid(ErrorCode.PASSWORD_TOO_SHORT, "password")
    if len(password.encode("utf-8")) > PASSWORD_MAX_BYTES:
        raise _invalid(ErrorCode.PASSWORD_TOO_LONG, "password")
    if password != confirm_password:
        raise _invalid(ErrorCode.PASSWORDS_DIFFER, "confirm_password")

    password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("ascii")
    user = User(
        username=username,
        username_key=key,
        password_hash=password_hash,
        created_at=clock.now(),
    )
    try:
        repo.add_user(db, user)
        db.commit()
    except IntegrityError as error:
        db.rollback()
        # Two sign-ups with the same name at once: the unique key decides. Any
        # other integrity error is a bug and goes on as a 500 server_error.
        if "username_key" not in str(error.orig):
            raise
        raise _invalid(ErrorCode.USERNAME_TAKEN, "username", 409) from None
    logger.info("Account created: %s", user.id)
    return user
