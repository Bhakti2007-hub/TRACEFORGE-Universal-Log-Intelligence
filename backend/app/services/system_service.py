"""Real-time system status, schema metadata, and phase contract service."""

import platform
import time
from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app import __version__
from app.config import get_settings
from app.database import Base
from app.models import (
    IngestionJob,
    IntegrityRecord,
    LogSource,
    NormalizedEvent,
    ParsedEvent,
    ParserConfiguration,
    ProcessingError,
    RawLogRecord,
)
from app.schemas.system import (
    ArchitectureLayer,
    ArchitectureResponse,
    CanonicalFieldSpec,
    DatabaseCounts,
    FormatSupportSummary,
    PipelineStageSummary,
    RuntimeInfo,
    SystemOverviewResponse,
    TableSummary,
)

PROCESS_START_TIME = time.monotonic()

PIPELINE_STAGES: list[PipelineStageSummary] = [
    PipelineStageSummary(
        key="ingestion",
        label="Ingestion",
        order=1,
        phase=2,
        status="planned",
        description="Bounded single-file, multi-file, and batch log intake with upload validation.",
    ),
    PipelineStageSummary(
        key="detection",
        label="Detection",
        order=2,
        phase=2,
        status="planned",
        description="Content-based format detection with explanation and manual override.",
    ),
    PipelineStageSummary(
        key="parsing",
        label="Parsing",
        order=3,
        phase=3,
        status="planned",
        description="Plugin-oriented parser registry extracting structured fields per format.",
    ),
    PipelineStageSummary(
        key="normalization",
        label="Normalization",
        order=4,
        phase=4,
        status="planned",
        description="Mapping extracted fields into the canonical TRACEFORGE event schema.",
    ),
    PipelineStageSummary(
        key="validation",
        label="Validation",
        order=5,
        phase=4,
        status="planned",
        description="Type, IP, port, timestamp, and required-field checks with record outcomes.",
    ),
    PipelineStageSummary(
        key="integrity",
        label="Integrity",
        order=6,
        phase=4,
        status="planned",
        description="SHA-256 hashing and immutable raw-to-normalized provenance tracking.",
    ),
    PipelineStageSummary(
        key="storage",
        label="Storage",
        order=7,
        phase=1,
        status="active",
        description="Relational schema initialized for SQLite (PostgreSQL-compatible design).",
    ),
]

TARGET_FORMATS: list[FormatSupportSummary] = [
    FormatSupportSummary(
        format_id="syslog",
        label="Syslog",
        phase=3,
        status="planned",
        detector_implemented=False,
        parser_implemented=False,
        notes="RFC 3164 / RFC 5424 header and message extraction.",
    ),
    FormatSupportSummary(
        format_id="json",
        label="JSON",
        phase=3,
        status="planned",
        detector_implemented=False,
        parser_implemented=False,
        notes="Single object, JSON array, and newline-delimited JSON records.",
    ),
    FormatSupportSummary(
        format_id="csv",
        label="CSV",
        phase=3,
        status="planned",
        detector_implemented=False,
        parser_implemented=False,
        notes="Header and delimiter inspection with row-level error isolation.",
    ),
    FormatSupportSummary(
        format_id="xml",
        label="XML",
        phase=3,
        status="planned",
        detector_implemented=False,
        parser_implemented=False,
        notes="Safe XML element parsing without external entity expansion.",
    ),
    FormatSupportSummary(
        format_id="cef",
        label="CEF",
        phase=3,
        status="planned",
        detector_implemented=False,
        parser_implemented=False,
        notes="Common Event Format pipe-delimited header and extension key-value pairs.",
    ),
    FormatSupportSummary(
        format_id="leef",
        label="LEEF",
        phase=3,
        status="planned",
        detector_implemented=False,
        parser_implemented=False,
        notes="Log Event Extended Format header and configurable delimiter parsing.",
    ),
]

ARCHITECTURE_LAYERS: list[ArchitectureLayer] = [
    ArchitectureLayer(order=1, name="Ingestion Layer", phase=2, status="planned", responsibility="Bounded file/batch intake, metadata extraction, and upload safety checks."),
    ArchitectureLayer(order=2, name="Format Detection Layer", phase=2, status="planned", responsibility="Structural content inspection for Syslog, JSON, CSV, XML, CEF, and LEEF."),
    ArchitectureLayer(order=3, name="Parser Registry", phase=3, status="planned", responsibility="Plugin-style parser interface, registration, versioning, and error isolation."),
    ArchitectureLayer(order=4, name="Field Extraction Layer", phase=3, status="planned", responsibility="Format-specific tokenization and intermediate structured field capture."),
    ArchitectureLayer(order=5, name="Canonical Normalization Layer", phase=4, status="planned", responsibility="Common event taxonomy mapping, timestamp/severity/protocol standardization."),
    ArchitectureLayer(order=6, name="Validation Engine", phase=4, status="planned", responsibility="IP, port, timestamp, type, and required-field checks (accepted/partial/rejected)."),
    ArchitectureLayer(order=7, name="Integrity and Provenance Layer", phase=4, status="planned", responsibility="Lossless raw retention, SHA-256 hashing, and transformation lineage."),
    ArchitectureLayer(order=8, name="Storage Layer", phase=1, status="active", responsibility="SQLAlchemy ORM with SQLite default and PostgreSQL-compatible schema."),
    ArchitectureLayer(order=9, name="Query and Analytics Layer", phase=6, status="planned", responsibility="Indexed event filtering, correlation windows, and database-derived metrics."),
    ArchitectureLayer(order=10, name="API Layer", phase=1, status="active", responsibility="FastAPI REST endpoints, Pydantic contracts, safe exception handling, and /docs."),
    ArchitectureLayer(order=11, name="Frontend Interface", phase=1, status="active", responsibility="React + TypeScript + Vite shell using the Crimson Protocol design system."),
]

CANONICAL_FIELDS: list[CanonicalFieldSpec] = [
    CanonicalFieldSpec(field="event_id", data_type="UUID string", required=True, description="Unique canonical event identifier."),
    CanonicalFieldSpec(field="source_id", data_type="UUID string | null", required=False, description="Reference to the registered LogSource."),
    CanonicalFieldSpec(field="event_timestamp", data_type="ISO-8601 UTC | null", required=False, description="Normalized timestamp parsed from the original record."),
    CanonicalFieldSpec(field="ingestion_timestamp", data_type="ISO-8601 UTC", required=True, description="UTC time when TRACEFORGE ingested the record."),
    CanonicalFieldSpec(field="event_category", data_type="string", required=True, description="High-level category within the TRACEFORGE taxonomy."),
    CanonicalFieldSpec(field="event_type", data_type="string", required=True, description="Specific event classification within the category."),
    CanonicalFieldSpec(field="severity", data_type="string", required=True, description="Normalized severity level."),
    CanonicalFieldSpec(field="source_ip", data_type="IPv4/IPv6 string | null", required=False, description="Validated source network address."),
    CanonicalFieldSpec(field="destination_ip", data_type="IPv4/IPv6 string | null", required=False, description="Validated destination network address."),
    CanonicalFieldSpec(field="source_port", data_type="int (0-65535) | null", required=False, description="Validated source transport port."),
    CanonicalFieldSpec(field="destination_port", data_type="int (0-65535) | null", required=False, description="Validated destination transport port."),
    CanonicalFieldSpec(field="protocol", data_type="string | null", required=False, description="Normalized network/transport protocol."),
    CanonicalFieldSpec(field="action", data_type="string | null", required=False, description="Observed device action (e.g., allow, deny, drop)."),
    CanonicalFieldSpec(field="device_identifier", data_type="string | null", required=False, description="Originating device hostname or identifier."),
    CanonicalFieldSpec(field="parser_name", data_type="string", required=True, description="Name of the parser plugin that processed the record."),
    CanonicalFieldSpec(field="schema_version", data_type="string", required=True, description="Canonical schema version used for normalization."),
    CanonicalFieldSpec(field="normalization_status", data_type="accepted | partial | rejected", required=True, description="Validation outcome assigned by the engine."),
    CanonicalFieldSpec(field="raw_event_reference", data_type="UUID string", required=True, description="Foreign key pointing to the immutable RawLogRecord."),
    CanonicalFieldSpec(field="metadata_json", data_type="JSON object", required=False, description="Preserved vendor-specific and unmapped attributes."),
]

PROJECT_NOTICE = (
    "Independent implementation inspired by the published Smart India Hackathon 2026 "
    "problem statement SIH26156 (Universal Log Pre-processing Framework). "
    "Not an official NTRO product."
)


def get_uptime_seconds() -> float:
    return round(time.monotonic() - PROCESS_START_TIME, 2)


def _count_rows(db: Session, model: type[Base]) -> int:
    return int(db.execute(select(func.count()).select_from(model)).scalar_one())


def get_system_overview(db: Session) -> SystemOverviewResponse:
    settings = get_settings()
    counts = DatabaseCounts(
        log_sources=_count_rows(db, LogSource),
        ingestion_jobs=_count_rows(db, IngestionJob),
        raw_log_records=_count_rows(db, RawLogRecord),
        parsed_events=_count_rows(db, ParsedEvent),
        normalized_events=_count_rows(db, NormalizedEvent),
        processing_errors=_count_rows(db, ProcessingError),
        integrity_records=_count_rows(db, IntegrityRecord),
        parser_configurations=_count_rows(db, ParserConfiguration),
    )
    runtime = RuntimeInfo(
        app_name=settings.app_name,
        subtitle=settings.app_subtitle,
        version=__version__,
        schema_version=settings.schema_version,
        environment=settings.environment,
        python_version=platform.python_version(),
        database_backend=settings.database_backend,
        max_upload_mb=settings.max_upload_mb,
        default_batch_size=settings.default_batch_size,
        uptime_seconds=get_uptime_seconds(),
        timestamp=datetime.now(timezone.utc),
    )
    return SystemOverviewResponse(
        runtime=runtime,
        counts=counts,
        pipeline_stages=PIPELINE_STAGES,
        supported_formats=TARGET_FORMATS,
        active_phase=1,
        notice=PROJECT_NOTICE,
    )


def get_architecture_spec(db: Session) -> ArchitectureResponse:
    settings = get_settings()
    table_summaries: list[TableSummary] = []
    for table_name, table in sorted(Base.metadata.tables.items()):
        row_count = int(db.execute(select(func.count()).select_from(table)).scalar_one())
        table_summaries.append(
            TableSummary(
                name=table_name,
                columns=[column.name for column in table.columns],
                row_count=row_count,
            )
        )
    return ArchitectureResponse(
        layers=ARCHITECTURE_LAYERS,
        tables=table_summaries,
        canonical_schema_version=settings.schema_version,
        canonical_fields=CANONICAL_FIELDS,
        api_docs_url="/docs",
        notice=PROJECT_NOTICE,
    )
