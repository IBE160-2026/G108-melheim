"""Database access for the identity slice."""

import uuid

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.modules.identity.models import Session as LoginSession
from app.modules.identity.models import User


def username_key_exists(db: Session, username_key: str) -> bool:
    return db.scalar(select(User.id).where(User.username_key == username_key)) is not None


def add_user(db: Session, user: User) -> None:
    """Insert and flush, so a unique-key clash raises IntegrityError here."""
    db.add(user)
    db.flush()


def find_user_by_key(db: Session, username_key: str) -> User | None:
    return db.scalar(select(User).where(User.username_key == username_key))


def get_user(db: Session, user_id: uuid.UUID) -> User | None:
    return db.get(User, user_id)


def add_session(db: Session, login_session: LoginSession) -> None:
    db.add(login_session)
    db.flush()


def find_session_by_hash(db: Session, token_hash: str) -> LoginSession | None:
    return db.scalar(select(LoginSession).where(LoginSession.token_hash == token_hash))


def delete_session_by_hash(db: Session, token_hash: str) -> None:
    db.execute(delete(LoginSession).where(LoginSession.token_hash == token_hash))
