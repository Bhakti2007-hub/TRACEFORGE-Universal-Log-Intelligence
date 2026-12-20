import React, { useEffect, useState } from 'react'
import { ExternalLink, RefreshCw } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import { API_DOCS_URL, fetchArchitecture } from '../services/api'
import type { ArchitectureResponse } from '../types/system'

export const DocumentationPage: React.FC = () => {
  const [data, setData] = useState<ArchitectureResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = async (signal?: AbortSignal) => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchArchitecture(signal)
      setData(result.data)
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError((err as Error).message)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal)
    return () => controller.abort()
  }, [])

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Reference · Live Metadata"
        title="System Documentation"
        description="Architectural layers, active SQLAlchemy tables, and draft canonical event schema retrieved directly from the backend."
        action={
          <a
            href={API_DOCS_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-crimson px-3.5 py-2 text-xs font-semibold text-on-accent transition-colors hover:bg-crimson-hover"
          >
            Open Swagger /docs
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        }
      />

      {error ? (
        <div className="rounded-[4px] border border-status-err-border bg-status-err-bg p-5 text-sm text-status-err">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-3 inline-flex items-center gap-1.5 rounded-[4px] border border-status-err-border bg-surface px-3 py-1.5 text-xs font-medium text-ink"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : null}

      {loading && !data ? (
        <div className="rounded-[4px] border border-line bg-surface p-6 text-sm text-muted">
          Fetching live specification from <code className="text-ink">/api/v1/system/architecture</code>...
        </div>
      ) : null}

      {data ? (
        <>
          {/* 11-Layer Architecture */}
          <section className="overflow-hidden rounded-[4px] border border-line bg-surface">
            <div className="border-b border-line bg-subtle px-5 py-3">
              <h2 className="text-sm font-semibold text-ink">11-Layer Modular Architecture</h2>
              <p className="text-xs text-muted">
                All processing logic executes in the Python backend; the React client acts strictly as the control interface.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[11px] uppercase tracking-[0.08em] text-muted">
                    <th className="px-5 py-2.5 font-mono font-medium">#</th>
                    <th className="px-4 py-2.5 font-mono font-medium">Layer</th>
                    <th className="px-4 py-2.5 font-mono font-medium">Responsibility</th>
                    <th className="px-5 py-2.5 font-mono font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {data.layers.map((layer) => (
                    <tr key={layer.order} className="hover:bg-subtle/60">
                      <td className="px-5 py-2.5 font-mono text-xs text-muted">
                        {String(layer.order).padStart(2, '0')}
                      </td>
                      <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">
                        {layer.name}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-ink/80">{layer.responsibility}</td>
                      <td className="px-5 py-2.5">
                        <StatusBadge
                          tone={layer.status === 'active' ? 'ok' : 'neutral'}
                          label={layer.status === 'active' ? 'Active' : `Phase ${layer.phase}`}
                          mono
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Database Schema */}
          <section className="overflow-hidden rounded-[4px] border border-line bg-surface">
            <div className="border-b border-line bg-subtle px-5 py-3">
              <h2 className="text-sm font-semibold text-ink">
                Initialized Database Tables ({data.tables.length})
              </h2>
              <p className="text-xs text-muted">
                Inspected from SQLAlchemy metadata. SQLite enforces foreign keys; schema is PostgreSQL-compatible.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[11px] uppercase tracking-[0.08em] text-muted">
                    <th className="px-5 py-2.5 font-mono font-medium">Table</th>
                    <th className="px-4 py-2.5 text-right font-mono font-medium">Rows</th>
                    <th className="px-5 py-2.5 font-mono font-medium">Columns</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {data.tables.map((table) => (
                    <tr key={table.name} className="align-top hover:bg-subtle/60">
                      <td className="px-5 py-2.5 font-mono text-xs font-semibold text-wine whitespace-nowrap">
                        {table.name}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums text-ink">
                        {table.row_count}
                      </td>
                      <td className="px-5 py-2.5 font-mono text-[11px] leading-relaxed text-muted">
                        {table.columns.join(', ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Canonical Event Taxonomy */}
          <section className="overflow-hidden rounded-[4px] border border-line bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-subtle px-5 py-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">Canonical Event Schema</h2>
                <p className="text-xs text-muted">
                  TRACEFORGE internal taxonomy (inspired by OCSF/ECS concepts; not claiming full standards compliance).
                </p>
              </div>
              <StatusBadge tone="wine" label={data.canonical_schema_version} mono />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[11px] uppercase tracking-[0.08em] text-muted">
                    <th className="px-5 py-2.5 font-mono font-medium">Field</th>
                    <th className="px-4 py-2.5 font-mono font-medium">Type</th>
                    <th className="px-4 py-2.5 font-mono font-medium">Required</th>
                    <th className="px-5 py-2.5 font-mono font-medium">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {data.canonical_fields.map((field) => (
                    <tr key={field.field} className="hover:bg-subtle/60">
                      <td className="px-5 py-2.5 font-mono text-xs font-medium text-ink whitespace-nowrap">
                        {field.field}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-wine whitespace-nowrap">
                        {field.data_type}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-muted">
                        {field.required ? 'yes' : 'no'}
                      </td>
                      <td className="px-5 py-2.5 text-xs text-ink/80">{field.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </div>
  )
}
