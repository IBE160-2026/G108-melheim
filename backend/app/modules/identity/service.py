"""Accounts and sessions (FR-1, FR-2, NFR-6, NFR-7, AD-11).

Sign-up checks run in the order of the form's fields and stop at the first
error, so the screen can put one message under the field it belongs to.
"""

import hashlib
import logging
import re
import secrets
import unicodedata

import bcrypt
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core import clock
from app.core.cookies import SESSION_LIFETIME
from app.core.errors import AppError, ErrorCode
from app.modules.identity import repo
from app.modules.identity.models import Session as LoginSession
from app.modules.identity.models import User

logger = logging.getLogger(__name__)

# Letters a–z, æ, ø, å (both cases), digits, "-" and "_"; 3 to 30 characters.
USERNAME_PATTERN = re.compile(r"[A-Za-z0-9ÆØÅæøå_-]{3,30}")
PASSWORD_MIN_CHARS = 8
# bcrypt only reads the first 72 bytes, so longer passwords are refused.
PASSWORD_MAX_BYTES = 72
# Random bytes in a session token (AD-11).
TOKEN_BYTES = 32
# Checked when the username is unknown, so a wrong name takes as long as a
# wrong password and the answer time does not tell which names exist.
_DUMMY_HASH = bcrypt.hashpw(b"not-a-real-password", bcrypt.gensalt())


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


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def start_session(db: Session, user: User) -> str:
    """Store a new session for the user and return its token for the cookie.
    Only the token's SHA-256 hash is stored (NFR-7)."""
    token = secrets.token_urlsafe(TOKEN_BYTES)
    repo.add_session(
        db,
        LoginSession(
            user_id=user.id,
            token_hash=_hash_token(token),
            expires_at=clock.now() + SESSION_LIFETIME,
        ),
    )
    db.commit()
    return token


def _invalid_credentials() -> AppError:
    # The same answer for a wrong name and a wrong password (FR-2).
    return AppError(ErrorCode.INVALID_CREDENTIALS, 401)


def log_in(db: Session, raw_username: str, password: str) -> tuple[User, str]:
    """Check the username and password; return the user and a new session token."""
    user = repo.find_user_by_key(db, username_key(normalize_username(raw_username)))
    # Same Unicode form as at sign-up, or a password typed as a + ring would not match.
    password_bytes = normalize_password(password).encode("utf-8")
    if len(password_bytes) > PASSWORD_MAX_BYTES:
        # bcrypt refuses more than 72 bytes; such a password was never accepted.
        raise _invalid_credentials()
    if user is None:
        bcrypt.checkpw(password_bytes, _DUMMY_HASH)
        raise _invalid_credentials()
    if not bcrypt.checkpw(password_bytes, user.password_hash.encode("ascii")):
        raise _invalid_credentials()
    token = start_session(db, user)
    logger.info("Logged in: %s", user.id)
    return user, token


def user_for_token(db: Session, token: str | None) -> User | None:
    """The user of a live session, or None for no, unknown or expired token."""
    if not token:
        return None
    login_session = repo.find_session_by_hash(db, _hash_token(token))
    if login_session is None:
        return None
    if login_session.expires_at <= clock.now():
        # An ended session is never valid again, so its row can go.
        repo.delete_session_by_hash(db, login_session.token_hash)
        db.commit()
        return None
    return repo.get_user(db, login_session.user_id)


def log_out(db: Session, token: str | None) -> None:
    """Delete the session row, if there is one (FR-2)."""
    if token:
        repo.delete_session_by_hash(db, _hash_token(token))
        db.commit()
