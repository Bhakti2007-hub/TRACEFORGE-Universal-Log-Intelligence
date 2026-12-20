"""Database engine, session factory, and schema initialization."""

from collections.abc import Generator
from pathlib import Path
from typing import Any

from sqlalchemy import Engine, create_engine, event, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import get_settings


class Base(DeclarativeBase):
    """Shared declarative base for all TRACEFORGE ORM models."""


def _ensure_sqlite_directory(database_url: str) -> None:
    parsed = make_url(database_url)
    if parsed.drivername.startswith("sqlite") and parsed.database and parsed.database != ":memory:":
        db_path = Path(parsed.database)
        if not db_path.is_absolute():
            db_path = (Path(__file__).resolve().parent.parent / db_path).resolve()
        db_path.parent.mkdir(parents=True, exist_ok=True)


def _create_db_engine(database_url: str) -> Engine:
    _ensure_sqlite_directory(database_url)
    is_sqlite = database_url.lower().startswith("sqlite")

    connect_args: dict[str, Any] = {"check_same_thread": False} if is_sqlite else {}
    engine_kwargs: dict[str, Any] = {
        "future": True,
        "pool_pre_ping": not is_sqlite,
        "connect_args": connect_args,
    }

    db_engine = create_engine(database_url, **engine_kwargs)

    if is_sqlite:
        @event.listens_for(db_engine, "connect")
        def _set_sqlite_pragmas(dbapi_connection: Any, _connection_record: Any) -> None:
            cursor = dbapi_connection.cursor()
            # Enforce foreign-key integrity in SQLite to match PostgreSQL behavior.
            cursor.execute("PRAGMA foreign_keys=ON;")
            cursor.execute("PRAGMA journal_mode=WAL;")
            cursor.close()

    return db_engine


settings = get_settings()
engine: Engine = _create_db_engine(settings.database_url)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a scoped SQLAlchemy session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_database() -> None:
    """Create all registered ORM tables if they do not yet exist."""
    # Import models so metadata is populated before create_all.
    from app import models  # noqa: F401

    Base.metadata.create_all(bind=engine)


def check_database_connection(db: Session) -> bool:
    """Execute a lightweight connectivity probe against the active database."""
    db.execute(text("SELECT 1"))
    return True
