"""System overview and architecture inspection schemas."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel


ModuleStatus = Literal["active", "planned"]


class DatabaseCounts(BaseModel):
    log_sources: int
    ingestion_jobs: int
    raw_log_records: int
    parsed_events: int
    normalized_events: int
    processing_errors: int
    integrity_records: int
    parser_configurations: int


class PipelineStageSummary(BaseModel):
    key: str
    label: str
    order: int
    phase: int
    status: ModuleStatus
    description: str


class FormatSupportSummary(BaseModel):
    format_id: str
    label: str
    phase: int
    status: ModuleStatus
    detector_implemented: bool
    parser_implemented: bool
    notes: str


class RuntimeInfo(BaseModel):
    app_name: str
    subtitle: str
    version: str
    schema_version: str
    environment: str
    python_version: str
    database_backend: str
    max_upload_mb: int
    default_batch_size: int
    uptime_seconds: float
    timestamp: datetime


class SystemOverviewResponse(BaseModel):
    runtime: RuntimeInfo
    counts: DatabaseCounts
    pipeline_stages: list[PipelineStageSummary]
    supported_formats: list[FormatSupportSummary]
    active_phase: int
    notice: str


class ArchitectureLayer(BaseModel):
    order: int
    name: str
    phase: int
    status: ModuleStatus
    responsibility: str


class TableSummary(BaseModel):
    name: str
    columns: list[str]
    row_count: int


class CanonicalFieldSpec(BaseModel):
    field: str
    data_type: str
    required: bool
    description: str


class ArchitectureResponse(BaseModel):
    layers: list[ArchitectureLayer]
    tables: list[TableSummary]
    canonical_schema_version: str
    canonical_fields: list[CanonicalFieldSpec]
    api_docs_url: str
    notice: str
