export type ModuleStatus = 'active' | 'planned'

export interface HealthResponse {
  status: 'ok' | 'degraded'
  service: string
  version: string
  environment: string
  database_backend: string
  database_connected: boolean
  timestamp: string
  uptime_seconds: number
}

export interface DatabaseCounts {
  log_sources: number
  ingestion_jobs: number
  raw_log_records: number
  parsed_events: number
  normalized_events: number
  processing_errors: number
  integrity_records: number
  parser_configurations: number
}

export interface PipelineStageSummary {
  key: string
  label: string
  order: number
  phase: number
  status: ModuleStatus
  description: string
}

export interface FormatSupportSummary {
  format_id: string
  label: string
  phase: number
  status: ModuleStatus
  detector_implemented: boolean
  parser_implemented: boolean
  notes: string
}

export interface RuntimeInfo {
  app_name: string
  subtitle: string
  version: string
  schema_version: string
  environment: string
  python_version: string
  database_backend: string
  max_upload_mb: number
  default_batch_size: number
  uptime_seconds: number
  timestamp: string
}

export interface SystemOverviewResponse {
  runtime: RuntimeInfo
  counts: DatabaseCounts
  pipeline_stages: PipelineStageSummary[]
  supported_formats: FormatSupportSummary[]
  active_phase: number
  notice: string
}

export interface ArchitectureLayer {
  order: number
  name: string
  phase: number
  status: ModuleStatus
  responsibility: string
}

export interface TableSummary {
  name: string
  columns: string[]
  row_count: number
}

export interface CanonicalFieldSpec {
  field: string
  data_type: string
  required: boolean
  description: string
}

export interface ArchitectureResponse {
  layers: ArchitectureLayer[]
  tables: TableSummary[]
  canonical_schema_version: string
  canonical_fields: CanonicalFieldSpec[]
  api_docs_url: string
  notice: string
}

export type NavSectionId =
  | 'overview'
  | 'ingestion'
  | 'pipeline'
  | 'explorer'
  | 'forensics'
  | 'sources'
  | 'parser-lab'
  | 'analytics'
  | 'docs'

export interface TimedResult<T> {
  data: T
  latencyMs: number
}
