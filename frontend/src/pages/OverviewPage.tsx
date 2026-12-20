import React from 'react'
import { ArrowRight, BookOpen, Database, ExternalLink, RefreshCw, ServerCrash } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import { API_DOCS_URL } from '../services/api'
import type { HealthResponse, NavSectionId, SystemOverviewResponse } from '../types/system'

interface OverviewPageProps {
  overview: SystemOverviewResponse | null
  health: HealthResponse | null
  latencyMs: number | null
  loading: boolean
  error: string | null
  onRetry: () => void
  onNavigate: (section: NavSectionId) => void
}

function formatUptime(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`
  const mins = Math.floor(seconds / 60)
  const rem = Math.round(seconds % 60)
  if (mins < 60) return `${mins}m ${rem}s`
  const hrs = Math.floor(mins / 60)
  return `${hrs}h ${mins % 60}m`
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  overview,
  health,
  latencyMs,
  loading,
  error,
  onRetry,
  onNavigate,
}) => {
  if (error && !overview) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Phase 1 · System Foundation"
          title="TRACEFORGE Overview"
          description="Live runtime diagnostics and relational storage readiness for the Universal Log Processing Framework."
        />
        <div className="border border-status-err-border bg-status-err-bg p-6 rounded-[4px]">
          <div className="flex items-start gap-3">
            <ServerCrash className="mt-0.5 h-5 w-5 shrink-0 text-status-err" />
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold text-status-err">
                Backend API unreachable
              </h2>
              <p className="mt-1 text-sm text-ink/80">{error}</p>
              <p className="mt-2 font-mono text-xs text-muted">
                Verify the FastAPI server is running on <span className="text-ink">127.0.0.1:8000</span>{' '}
                and reachable via <span className="text-ink">/api/v1/health</span>.
              </p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex items-center gap-2 rounded-[4px] bg-crimson px-3.5 py-2 text-xs font-semibold text-on-accent transition-colors hover:bg-crimson-hover"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Connection
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (loading && !overview) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Phase 1 · System Foundation"
          title="TRACEFORGE Overview"
          description="Connecting to FastAPI backend and inspecting relational storage..."
        />
        <div className="border border-line bg-surface p-8 text-sm text-muted rounded-[4px]">
          Loading live status from <code className="text-ink">/api/v1/system/overview</code>...
        </div>
      </div>
    )
  }

  if (!overview) return null

  const { runtime, counts, pipeline_stages, supported_formats } = overview

  const entityRows = [
    { label: 'Registered Sources', table: 'log_sources', value: counts.log_sources, note: 'Phase 6 onboarding' },
    { label: 'Parser Configurations', table: 'parser_configurations', value: counts.parser_configurations, note: 'Phase 3/6 registry' },
    { label: 'Ingestion Jobs', table: 'ingestion_jobs', value: counts.ingestion_jobs, note: 'Phase 2/5 runner' },
    { label: 'Raw Log Records', table: 'raw_log_records', value: counts.raw_log_records, note: 'Immutable originals' },
    { label: 'Parsed Events', table: 'parsed_events', value: counts.parsed_events, note: 'Intermediate extraction' },
    { label: 'Normalized Events', table: 'normalized_events', value: counts.normalized_events, note: 'Canonical schema' },
    { label: 'Integrity Records', table: 'integrity_records', value: counts.integrity_records, note: 'SHA-256 provenance' },
    { label: 'Processing Errors', table: 'processing_errors', value: counts.processing_errors, note: 'Isolated failures' },
  ]

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={`Phase ${overview.active_phase} · Computing Foundation`}
        title="TRACEFORGE Control Workspace"
        description={runtime.subtitle}
        action={
          <>
            <button
              type="button"
              onClick={() => onNavigate('docs')}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-subtle"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Architecture
            </button>
            <a
              href={API_DOCS_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-crimson px-3.5 py-2 text-xs font-semibold text-on-accent transition-colors hover:bg-crimson-hover"
            >
              API Docs
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </>
        }
      />

      {/* Structural Dark Pipeline Strip (Oxblood + Wine) */}
      <section className="overflow-hidden rounded-[4px] border border-oxblood bg-oxblood text-blush">
        <div className="flex flex-col gap-2 border-b border-wine/80 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-white">
              Processing Pipeline Architecture
            </h2>
            <p className="text-xs text-blush/65">
              Live implementation status across the seven TRACEFORGE pipeline stages.
            </p>
          </div>
          <span className="font-mono text-[11px] text-amber">
            {pipeline_stages.filter((s) => s.status === 'active').length} / {pipeline_stages.length}{' '}
            stages active in Phase 1
          </span>
        </div>

        <div className="grid grid-cols-2 divide-x divide-y divide-wine/70 sm:grid-cols-4 lg:grid-cols-7 lg:divide-y-0">
          {pipeline_stages.map((stage) => {
            const isActive = stage.status === 'active'
            return (
              <div
                key={stage.key}
                className={`flex flex-col justify-between p-4 ${isActive ? 'bg-wine/65' : 'bg-oxblood'}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-blush/50">
                      0{stage.order}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full ${isActive ? 'bg-crimson' : 'bg-blush/25'}`}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-2 font-display text-sm font-semibold text-white">
                    {stage.label}
                  </div>
                </div>
                <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.08em]">
                  {isActive ? (
                    <span className="text-amber">Active · P{stage.phase}</span>
                  ) : (
                    <span className="text-blush/45">Planned · P{stage.phase}</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Primary diagnostic strip — crisp hairline dividers, no puffy cards */}
      <section className="grid grid-cols-1 divide-y divide-line rounded-[4px] border border-line bg-surface sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        <div className="p-5">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            Backend Service
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-display text-xl font-bold text-ink">
              {health?.database_connected ? 'Connected' : 'Degraded'}
            </span>
          </div>
          <div className="mt-1 font-mono text-xs text-muted">
            v{runtime.version} · {latencyMs !== null ? `${latencyMs} ms probe` : 'probing'}
          </div>
        </div>

        <div className="p-5">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            Database Engine
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Database className="h-4 w-4 text-wine" />
            <span className="font-display text-xl font-bold uppercase text-ink">
              {runtime.database_backend}
            </span>
          </div>
          <div className="mt-1 font-mono text-xs text-muted">PostgreSQL-compatible schema</div>
        </div>

        <div className="p-5">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            Stored Records
          </div>
          <div className="mt-2 font-display text-xl font-bold tabular-nums text-ink">
            {counts.raw_log_records}
          </div>
          <div className="mt-1 font-mono text-xs text-muted">
            {counts.normalized_events} normalized · 0 mock rows
          </div>
        </div>

        <div className="p-5">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            Runtime Environment
          </div>
          <div className="mt-2 font-display text-xl font-bold text-ink">
            Python {runtime.python_version}
          </div>
          <div className="mt-1 font-mono text-xs text-muted">
            {runtime.environment} · uptime {formatUptime(runtime.uptime_seconds)}
          </div>
        </div>
      </section>

      {/* Two-column real data tables */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Database Entity Counts */}
        <section className="xl:col-span-7 overflow-hidden rounded-[4px] border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line bg-subtle px-5 py-3">
            <div>
              <h2 className="text-sm font-semibold text-ink">Relational Repository State</h2>
              <p className="text-xs text-muted">Live row counts queried directly from SQLAlchemy.</p>
            </div>
            <StatusBadge tone="ok" label="Schema Ready" mono />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-[11px] uppercase tracking-[0.08em] text-muted">
                  <th className="px-5 py-2.5 font-mono font-medium">Entity</th>
                  <th className="px-4 py-2.5 font-mono font-medium">Table</th>
                  <th className="px-4 py-2.5 text-right font-mono font-medium">Rows</th>
                  <th className="px-5 py-2.5 font-mono font-medium">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {entityRows.map((row) => (
                  <tr key={row.table} className="hover:bg-subtle/60">
                    <td className="px-5 py-2.5 font-medium text-ink">{row.label}</td>
                    <td className="px-4 py-2.5 font-mono text-xs text-wine">{row.table}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums text-ink">
                      {row.value}
                    </td>
                    <td className="px-5 py-2.5 text-xs text-muted">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Target Formats + Runtime Guardrails */}
        <div className="xl:col-span-5 flex flex-col gap-6">
          <section className="overflow-hidden rounded-[4px] border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line bg-subtle px-5 py-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">Target Log Formats</h2>
                <p className="text-xs text-muted">Detectors and parsers scheduled for Phases 2–3.</p>
              </div>
              <StatusBadge tone="warn" label="Not Yet Active" mono />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[11px] uppercase tracking-[0.08em] text-muted">
                    <th className="px-5 py-2.5 font-mono font-medium">Format</th>
                    <th className="px-4 py-2.5 font-mono font-medium">Detector</th>
                    <th className="px-5 py-2.5 font-mono font-medium">Parser</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {supported_formats.map((fmt) => (
                    <tr key={fmt.format_id} className="hover:bg-subtle/60">
                      <td className="px-5 py-2.5">
                        <span className="font-mono text-xs font-semibold text-ink">
                          {fmt.label}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusBadge
                          tone={fmt.detector_implemented ? 'ok' : 'neutral'}
                          label={fmt.detector_implemented ? 'Active' : 'Phase 2'}
                          mono
                        />
                      </td>
                      <td className="px-5 py-2.5">
                        <StatusBadge
                          tone={fmt.parser_implemented ? 'ok' : 'neutral'}
                          label={fmt.parser_implemented ? 'Active' : `Phase ${fmt.phase}`}
                          mono
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-[4px] border border-line bg-surface p-5">
            <h2 className="text-sm font-semibold text-ink">Configured Runtime Guardrails</h2>
            <dl className="mt-3 divide-y divide-line/70 text-xs">
              <div className="flex items-center justify-between py-2">
                <dt className="text-muted">Canonical Schema Version</dt>
                <dd className="font-mono text-ink">{runtime.schema_version}</dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-muted">Max Upload Limit</dt>
                <dd className="font-mono text-ink">{runtime.max_upload_mb} MB</dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-muted">Default Batch Size</dt>
                <dd className="font-mono text-ink">{runtime.default_batch_size} records</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => onNavigate('ingestion')}
              className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-wine transition-colors hover:text-crimson"
            >
              Inspect Phase 2 Ingestion contract
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
