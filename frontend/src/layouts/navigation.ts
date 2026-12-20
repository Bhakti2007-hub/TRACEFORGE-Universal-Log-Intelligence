import {
  Activity,
  BarChart3,
  BookOpen,
  Cpu,
  FlaskConical,
  GitBranch,
  LayoutDashboard,
  Search,
  Server,
  Upload,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { NavSectionId } from '../types/system'

export interface NavItemConfig {
  id: NavSectionId
  label: string
  group: 'Core' | 'Workspaces' | 'Reference'
  icon: LucideIcon
  phase: number
  implemented: boolean
  summary: string
  plannedEndpoints: string[]
  plannedCapabilities: string[]
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'overview',
    label: 'Overview',
    group: 'Core',
    icon: LayoutDashboard,
    phase: 1,
    implemented: true,
    summary: 'Live runtime diagnostics, database counts, pipeline readiness, and API connectivity.',
    plannedEndpoints: ['/api/v1/health', '/api/v1/system/overview'],
    plannedCapabilities: [],
  },
  {
    id: 'ingestion',
    label: 'Ingestion Workspace',
    group: 'Workspaces',
    icon: Upload,
    phase: 2,
    implemented: false,
    summary:
      'Bounded single-file, multi-file, and batch log intake with content-based format detection and upload validation.',
    plannedEndpoints: [
      'POST /api/v1/ingestion/upload',
      'POST /api/v1/ingestion/detect',
      'GET /api/v1/ingestion/jobs',
    ],
    plannedCapabilities: [
      'Drag-and-drop and multi-file upload with filename sanitization and size guardrails',
      'Content-based format detection across Syslog, JSON, CSV, XML, CEF, and LEEF',
      'Manual format override when detection confidence is ambiguous',
      'Tracked ingestion job lifecycle with bounded batch processing',
    ],
  },
  {
    id: 'pipeline',
    label: 'Processing Pipeline',
    group: 'Workspaces',
    icon: GitBranch,
    phase: 5,
    implemented: false,
    summary:
      'End-to-end execution monitor covering Ingestion, Detection, Parsing, Normalization, Validation, Integrity, and Storage.',
    plannedEndpoints: [
      'POST /api/v1/jobs/{job_id}/execute',
      'GET /api/v1/jobs/{job_id}',
      'GET /api/v1/jobs/{job_id}/errors',
    ],
    plannedCapabilities: [
      'Batch and bounded incremental queue execution with configurable batch size',
      'Record-level error isolation so malformed entries never abort an entire job',
      'Per-stage timing measurements and real throughput telemetry',
      'Job cancellation support where safely interruptible',
    ],
  },
  {
    id: 'explorer',
    label: 'Event Explorer',
    group: 'Workspaces',
    icon: Search,
    phase: 6,
    implemented: false,
    summary:
      'Searchable, indexed canonical event repository with filtering, sorting, pagination, and correlation windows.',
    plannedEndpoints: [
      'GET /api/v1/events',
      'GET /api/v1/events/{event_id}',
      'GET /api/v1/events/export',
    ],
    plannedCapabilities: [
      'Multi-field filters: source, device, severity, category, IP, protocol, action, timestamp, status',
      'Server-side pagination and deterministic sorting over indexed columns',
      'Detail inspection drawer linking raw payload, parsed fields, normalized event, and hash',
      'Configurable time-window event correlation (distinguished from proof of causality)',
    ],
  },
  {
    id: 'forensics',
    label: 'Event Forensics',
    group: 'Workspaces',
    icon: Activity,
    phase: 4,
    implemented: false,
    summary:
      'Side-by-side raw-versus-normalized inspection, SHA-256 integrity verification, and transformation lineage.',
    plannedEndpoints: [
      'GET /api/v1/integrity/{record_id}',
      'POST /api/v1/integrity/{record_id}/verify',
      'GET /api/v1/events/{event_id}/history',
    ],
    plannedCapabilities: [
      'Immutable original raw payload comparison against normalized canonical fields',
      'Visual distinction of mapped, transformed, preserved, and missing attributes',
      'On-demand SHA-256 digest re-computation and mismatch reporting',
      'Parser version and schema version provenance chain for every event',
    ],
  },
  {
    id: 'sources',
    label: 'Source Registry',
    group: 'Workspaces',
    icon: Server,
    phase: 6,
    implemented: false,
    summary:
      'Plug-and-play device registration, parser binding, and editable source-to-canonical field mappings.',
    plannedEndpoints: [
      'GET /api/v1/sources',
      'POST /api/v1/sources',
      'PUT /api/v1/sources/{source_id}',
      'DELETE /api/v1/sources/{source_id}',
    ],
    plannedCapabilities: [
      'Guided onboarding workflow for firewalls, routers, switches, VPN gateways, and appliances',
      'Parser selection and editable field-mapping rules stored in PostgreSQL-compatible tables',
      'Sample record validation and preview before activating a configuration',
      'Safe edit and delete operations with explicit confirmation',
    ],
  },
  {
    id: 'parser-lab',
    label: 'Parser Laboratory',
    group: 'Workspaces',
    icon: FlaskConical,
    phase: 3,
    implemented: false,
    summary:
      'Interactive testing bench for the plugin-oriented parser registry across all six target log formats.',
    plannedEndpoints: [
      'GET /api/v1/parsers',
      'POST /api/v1/parsers/{parser_name}/test',
      'POST /api/v1/parsers/detect',
    ],
    plannedCapabilities: [
      'Run individual registered parsers against pasted sample log records',
      'Inspect intermediate extracted fields alongside validation diagnostics',
      'Verify parser version metadata and shared BaseParser contract compliance',
      'Preview normalized canonical output without committing to storage',
    ],
  },
  {
    id: 'analytics',
    label: 'Analytics',
    group: 'Workspaces',
    icon: BarChart3,
    phase: 7,
    implemented: false,
    summary:
      'Database-derived processing metrics, format/source/severity distributions, and benchmark experiment results.',
    plannedEndpoints: [
      'GET /api/v1/analytics/summary',
      'GET /api/v1/analytics/distributions',
      'GET /api/v1/analytics/performance',
    ],
    plannedCapabilities: [
      'Real counts and success rates aggregated strictly from stored database records',
      'Source, severity, event category, and protocol distributions',
      'Actual measured throughput, latency breakdown, and memory benchmarks',
      'Explicit labeling of any synthetic benchmark dataset results',
    ],
  },
  {
    id: 'docs',
    label: 'System Documentation',
    group: 'Reference',
    icon: BookOpen,
    phase: 1,
    implemented: true,
    summary:
      'Architecture layers, relational schema inspection, canonical event taxonomy, and OpenAPI reference.',
    plannedEndpoints: ['/api/v1/system/architecture', '/docs'],
    plannedCapabilities: [],
  },
]

export const NAV_GROUPS: Array<{ label: NavItemConfig['group']; icon: LucideIcon }> = [
  { label: 'Core', icon: LayoutDashboard },
  { label: 'Workspaces', icon: Cpu },
  { label: 'Reference', icon: BookOpen },
]
