"""Database access for the identity slice."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.modules.identity.models import User


def username_key_exists(db: Session, username_key: str) -> bool:
    return db.scalar(select(User.id).where(User.username_key == username_key)) is not None


def add_user(db: Session, user: User) -> None:
    """Insert and flush, so a unique-key clash raises IntegrityError here."""
    db.add(user)
    db.flush()
