"""Environment-driven application configuration for TRACEFORGE."""

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_ROOT = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Typed runtime settings loaded from environment variables or .env file."""

    model_config = SettingsConfigDict(
        env_prefix="TRACEFORGE_",
        env_file=BACKEND_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "TRACEFORGE"
    app_subtitle: str = "Computing Systems & Universal Log Processing Framework"
    schema_version: str = "1.0.0-draft"
    environment: Literal["development", "staging", "production", "testing"] = "development"
    debug: bool = False
    api_v1_prefix: str = "/api/v1"

    host: str = "127.0.0.1"
    port: int = 8000

    # SQLite default for local development; PostgreSQL URLs are supported unchanged.
    database_url: str = f"sqlite:///{(BACKEND_ROOT / 'data' / 'traceforge.db').as_posix()}"

    # Bounded ingestion guardrails (enforced by Phase 2 ingestion layer)
    max_upload_mb: int = Field(default=50, ge=1, le=1024)
    default_batch_size: int = Field(default=500, ge=1, le=10000)

    # Allowed frontend origins
    cors_origins: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ]
    )

    log_level: Literal["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"] = "INFO"

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: object) -> object:
        if isinstance(value, str):
            stripped = value.strip()
            if stripped.startswith("["):
                import json

                return json.loads(stripped)
            return [origin.strip() for origin in stripped.split(",") if origin.strip()]
        return value

    @property
    def database_backend(self) -> str:
        """Return a safe backend label without leaking credentials."""
        url = self.database_url.lower()
        if url.startswith("sqlite"):
            return "sqlite"
        if url.startswith("postgresql"):
            return "postgresql"
        return url.split(":", 1)[0] if ":" in url else "unknown"


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings instance."""
    return Settings()
