import React from 'react'
import { ArrowLeft, Lock } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import type { NavItemConfig } from '../layouts/navigation'
import type { NavSectionId } from '../types/system'

interface PhaseContractPageProps {
  item: NavItemConfig
  onNavigate: (section: NavSectionId) => void
}

/**
 * Honest phase-gated specification view for workspaces scheduled in Phases 2-7.
 * Intentionally avoids fake UI controls, mock datasets, or non-functional buttons.
 */
export const PhaseContractPage: React.FC<PhaseContractPageProps> = ({ item, onNavigate }) => (
  <div className="space-y-6">
    <PageHeader
      eyebrow={`Scheduled · Phase ${item.phase}`}
      title={item.label}
      description={item.summary}
      action={
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="inline-flex items-center gap-1.5 rounded-[4px] border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-subtle"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Overview
        </button>
      }
    />

    <div className="rounded-[4px] border border-status-warn-border bg-status-warn-bg px-5 py-4 text-sm">
      <div className="flex items-start gap-3">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-status-warn" />
        <div>
          <span className="font-semibold text-status-warn">
            Not yet implemented in Phase 1.
          </span>{' '}
          <span className="text-ink/80">
            TRACEFORGE is built incrementally. Interactive controls for {item.label} will be
            enabled only once the corresponding backend module is implemented and tested in Phase{' '}
            {item.phase}.
          </span>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className="rounded-[4px] border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line bg-subtle px-5 py-3">
          <h2 className="text-sm font-semibold text-ink">Planned Module Scope</h2>
          <StatusBadge tone="neutral" label={`Phase ${item.phase}`} mono />
        </div>
        <ul className="divide-y divide-line/70 px-5 text-sm">
          {item.plannedCapabilities.map((cap, idx) => (
            <li key={idx} className="flex gap-3 py-3 text-ink/85">
              <span className="mt-0.5 font-mono text-[11px] text-wine">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span>{cap}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-[4px] border border-line bg-surface">
        <div className="border-b border-line bg-subtle px-5 py-3">
          <h2 className="text-sm font-semibold text-ink">Planned API Endpoints</h2>
        </div>
        <div className="p-5">
          <div className="space-y-2 rounded-[4px] bg-oxblood p-4 font-mono text-xs text-blush">
            {item.plannedEndpoints.map((endpoint) => (
              <div key={endpoint} className="flex items-center gap-2">
                <span className="text-amber">→</span>
                <span>{endpoint}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">
            Endpoint paths are subject to refinement during Phase {item.phase} implementation and
            OpenAPI schema validation.
          </p>
        </div>
      </section>
    </div>
  </div>
)
