"""Relational schema foundation for TRACEFORGE.

Designed for SQLite local development and PostgreSQL portability:
- Uses explicit UUID string primary keys (length 36)
- Uses timezone-aware DateTime columns
- Uses portable JSON columns for structured metadata/payload extracts
- Enforces foreign-key provenance chain: RawLogRecord -> ParsedEvent -> NormalizedEvent
  with parallel IntegrityRecord and ProcessingError tracking.
"""

from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def _uuid_str() -> str:
    return str(uuid4())


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class LogSource(Base):
    """Registered network device or telemetry source."""

    __tablename__ = "log_sources"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    name: Mapped[str] = mapped_column(String(120), nullable=False, unique=True)
    device_type: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    vendor: Mapped[str | None] = mapped_column(String(80), nullable=True)
    hostname: Mapped[str | None] = mapped_column(String(255), nullable=True)
    expected_format: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=_utc_now, onupdate=_utc_now
    )

    parser_configs: Mapped[list["ParserConfiguration"]] = relationship(
        back_populates="source", cascade="all, delete-orphan"
    )
    ingestion_jobs: Mapped[list["IngestionJob"]] = relationship(back_populates="source")


class ParserConfiguration(Base):
    """Parser binding and runtime options attached to a LogSource."""

    __tablename__ = "parser_configurations"
    __table_args__ = (
        UniqueConstraint("source_id", "parser_name", name="uq_parser_config_source_parser"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    source_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("log_sources.id", ondelete="CASCADE"), nullable=False, index=True
    )
    parser_name: Mapped[str] = mapped_column(String(80), nullable=False)
    parser_version: Mapped[str] = mapped_column(String(32), nullable=False, default="1.0.0")
    source_format: Mapped[str] = mapped_column(String(32), nullable=False)
    options_json: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False, default=dict)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=_utc_now, onupdate=_utc_now
    )

    source: Mapped["LogSource"] = relationship(back_populates="parser_configs")
    field_mappings: Mapped[list["FieldMapping"]] = relationship(
        back_populates="parser_configuration", cascade="all, delete-orphan"
    )


class FieldMapping(Base):
    """Explicit source-field to canonical-field mapping rule."""

    __tablename__ = "field_mappings"
    __table_args__ = (
        UniqueConstraint(
            "parser_configuration_id",
            "source_field",
            "canonical_field",
            name="uq_field_mapping_rule",
        ),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    parser_configuration_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("parser_configurations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    source_field: Mapped[str] = mapped_column(String(128), nullable=False)
    canonical_field: Mapped[str] = mapped_column(String(128), nullable=False)
    transform: Mapped[str | None] = mapped_column(String(64), nullable=True)
    default_value: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_required: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utc_now)

    parser_configuration: Mapped["ParserConfiguration"] = relationship(back_populates="field_mappings")


class IngestionJob(Base):
    """Tracked batch or incremental ingestion execution."""

    __tablename__ = "ingestion_jobs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    source_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("log_sources.id", ondelete="SET NULL"), nullable=True, index=True
    )
    filename: Mapped[str | None] = mapped_column(String(255), nullable=True)
    file_size_bytes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    detected_format: Mapped[str | None] = mapped_column(String(32), nullable=True, index=True)
    detection_confidence: Mapped[float | None] = mapped_column(Float, nullable=True)
    detection_explanation: Mapped[str | None] = mapped_column(Text, nullable=True)
    selected_parser: Mapped[str | None] = mapped_column(String(80), nullable=True)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="pending", index=True)
    batch_size: Mapped[int] = mapped_column(Integer, nullable=False, default=500)
    total_records: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    accepted_records: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    partial_records: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    rejected_records: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utc_now, index=True)

    source: Mapped["LogSource | None"] = relationship(back_populates="ingestion_jobs")
    raw_records: Mapped[list["RawLogRecord"]] = relationship(
        back_populates="job", cascade="all, delete-orphan"
    )
    errors: Mapped[list["ProcessingError"]] = relationship(
        back_populates="job", cascade="all, delete-orphan"
    )
    metrics: Mapped[list["ProcessingMetrics"]] = relationship(
        back_populates="job", cascade="all, delete-orphan"
    )


class RawLogRecord(Base):
    """Immutable original log payload preserved prior to normalization."""

    __tablename__ = "raw_log_records"
    __table_args__ = (
        Index("ix_raw_records_job_sequence", "job_id", "sequence_number"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    job_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("ingestion_jobs.id", ondelete="CASCADE"), nullable=False, index=True
    )
    source_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("log_sources.id", ondelete="SET NULL"), nullable=True, index=True
    )
    sequence_number: Mapped[int] = mapped_column(Integer, nullable=False)
    raw_payload: Mapped[str] = mapped_column(Text, nullable=False)
    sha256_hash: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    byte_length: Mapped[int] = mapped_column(Integer, nullable=False)
    ingested_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utc_now)

    job: Mapped["IngestionJob"] = relationship(back_populates="raw_records")
    parsed_event: Mapped["ParsedEvent | None"] = relationship(
        back_populates="raw_record", uselist=False, cascade="all, delete-orphan"
    )
    integrity_record: Mapped["IntegrityRecord | None"] = relationship(
        back_populates="raw_record", uselist=False, cascade="all, delete-orphan"
    )


class ParsedEvent(Base):
    """Intermediate parser extraction tied to a single RawLogRecord."""

    __tablename__ = "parsed_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    raw_record_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("raw_log_records.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    parser_name: Mapped[str] = mapped_column(String(80), nullable=False)
    parser_version: Mapped[str] = mapped_column(String(32), nullable=False)
    detected_format: Mapped[str] = mapped_column(String(32), nullable=False)
    extracted_fields: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False, default=dict)
    parse_status: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    parsed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utc_now)

    raw_record: Mapped["RawLogRecord"] = relationship(back_populates="parsed_event")
    normalized_event: Mapped["NormalizedEvent | None"] = relationship(
        back_populates="parsed_event", uselist=False, cascade="all, delete-orphan"
    )


class NormalizedEvent(Base):
    """Canonical event record derived from a ParsedEvent without altering raw input."""

    __tablename__ = "normalized_events"
    __table_args__ = (
        Index("ix_norm_events_timestamp_severity", "event_timestamp", "severity"),
        Index("ix_norm_events_ips", "source_ip", "destination_ip"),
        Index("ix_norm_events_category_action", "event_category", "action"),
    )

    event_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    parsed_event_id: Mapped[str | None] = mapped_column(
        String(36),
        ForeignKey("parsed_events.id", ondelete="SET NULL"),
        nullable=True,
        unique=True,
        index=True,
    )
    raw_event_reference: Mapped[str] = mapped_column(
        String(36), ForeignKey("raw_log_records.id", ondelete="CASCADE"), nullable=False, index=True
    )
    source_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("log_sources.id", ondelete="SET NULL"), nullable=True, index=True
    )
    event_timestamp: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True, index=True)
    ingestion_timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utc_now)
    event_category: Mapped[str] = mapped_column(String(64), nullable=False, default="uncategorized", index=True)
    event_type: Mapped[str] = mapped_column(String(96), nullable=False, default="unknown")
    severity: Mapped[str] = mapped_column(String(32), nullable=False, default="unknown", index=True)
    source_ip: Mapped[str | None] = mapped_column(String(45), nullable=True, index=True)
    destination_ip: Mapped[str | None] = mapped_column(String(45), nullable=True, index=True)
    source_port: Mapped[int | None] = mapped_column(Integer, nullable=True)
    destination_port: Mapped[int | None] = mapped_column(Integer, nullable=True)
    protocol: Mapped[str | None] = mapped_column(String(32), nullable=True, index=True)
    action: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)
    device_identifier: Mapped[str | None] = mapped_column(String(255), nullable=True, index=True)
    parser_name: Mapped[str] = mapped_column(String(80), nullable=False)
    schema_version: Mapped[str] = mapped_column(String(32), nullable=False)
    normalization_status: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    validation_issues: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    metadata_json: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False, default=dict)

    parsed_event: Mapped["ParsedEvent | None"] = relationship(back_populates="normalized_event")


class IntegrityRecord(Base):
    """SHA-256 hash and verification metadata for lossless raw preservation."""

    __tablename__ = "integrity_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    raw_record_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("raw_log_records.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    normalized_event_id: Mapped[str | None] = mapped_column(
        String(36),
        ForeignKey("normalized_events.event_id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    algorithm: Mapped[str] = mapped_column(String(16), nullable=False, default="SHA-256")
    recorded_hash: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    parser_name: Mapped[str | None] = mapped_column(String(80), nullable=True)
    parser_version: Mapped[str | None] = mapped_column(String(32), nullable=True)
    schema_version: Mapped[str | None] = mapped_column(String(32), nullable=True)
    last_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    verification_status: Mapped[str] = mapped_column(String(32), nullable=False, default="unverified")
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utc_now)

    raw_record: Mapped["RawLogRecord"] = relationship(back_populates="integrity_record")


class ProcessingError(Base):
    """Isolated record- or stage-level processing error."""

    __tablename__ = "processing_errors"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    job_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("ingestion_jobs.id", ondelete="CASCADE"), nullable=False, index=True
    )
    raw_record_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("raw_log_records.id", ondelete="SET NULL"), nullable=True, index=True
    )
    stage: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    error_code: Mapped[str] = mapped_column(String(64), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    details_json: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utc_now)

    job: Mapped["IngestionJob"] = relationship(back_populates="errors")


class ProcessingMetrics(Base):
    """Measured runtime metrics captured per ingestion job."""

    __tablename__ = "processing_metrics"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    job_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("ingestion_jobs.id", ondelete="CASCADE"), nullable=False, index=True
    )
    batch_size: Mapped[int] = mapped_column(Integer, nullable=False)
    detection_duration_ms: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    parse_duration_ms: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    normalize_duration_ms: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    validate_duration_ms: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    persist_duration_ms: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    total_duration_ms: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    records_per_second: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    peak_memory_mb: Mapped[float | None] = mapped_column(Float, nullable=True)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utc_now)

    job: Mapped["IngestionJob"] = relationship(back_populates="metrics")
