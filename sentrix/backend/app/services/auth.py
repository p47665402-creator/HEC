from datetime import UTC, datetime, timedelta
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import generate_token, hash_password, hash_token, verify_password
from app.models import AuthSession, User


def get_user_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(User.email == email.lower()))


def create_user(db: Session, email: str, password: str) -> User:
    user = User(email=email.lower(), hashed_password=hash_password(password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str) -> User | None:
    user = get_user_by_email(db, email)
    if user is None or not user.is_active:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user


def create_session(db: Session, user: User) -> tuple[AuthSession, str]:
    token = generate_token()
    auth_session = AuthSession(
        user_id=user.id,
        token_hash=hash_token(token),
        expires_at=datetime.now(UTC) + timedelta(hours=settings.session_ttl_hours),
    )
    db.add(auth_session)
    db.commit()
    db.refresh(auth_session)
    return auth_session, token


def is_expired(expires_at: datetime) -> bool:
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=UTC)
    return expires_at <= datetime.now(UTC)


def get_session_user(db: Session, token: str | None) -> tuple[User, AuthSession] | None:
    if not token:
        return None
    auth_session = db.scalar(
        select(AuthSession).where(AuthSession.token_hash == hash_token(token))
    )
    if auth_session is None or is_expired(auth_session.expires_at):
        return None
    if not auth_session.user.is_active:
        return None
    return auth_session.user, auth_session


def list_sessions(db: Session, user_id: UUID) -> list[AuthSession]:
    return list(
        db.scalars(
            select(AuthSession)
            .where(AuthSession.user_id == user_id)
            .order_by(AuthSession.created_at.desc())
        ).all()
    )


def delete_session_by_token(db: Session, token: str | None) -> None:
    if not token:
        return
    auth_session = db.scalar(
        select(AuthSession).where(AuthSession.token_hash == hash_token(token))
    )
    if auth_session is not None:
        db.delete(auth_session)
        db.commit()


def get_session_for_user(db: Session, session_id: UUID, user_id: UUID) -> AuthSession | None:
    return db.scalar(
        select(AuthSession).where(
            AuthSession.id == session_id,
            AuthSession.user_id == user_id,
        )
    )


def delete_session(db: Session, auth_session: AuthSession) -> None:
    db.delete(auth_session)
    db.commit()
