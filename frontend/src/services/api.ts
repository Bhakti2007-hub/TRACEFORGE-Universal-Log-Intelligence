import type {
  ArchitectureResponse,
  HealthResponse,
  SystemOverviewResponse,
  TimedResult,
} from '../types/system'

const configuredBase = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '')

// In dev, Vite proxies /api and /docs to the backend so same-origin requests also work seamlessly.
export const API_BASE_URL = configuredBase || ''
export const API_DOCS_URL = `${API_BASE_URL || ''}/docs`

async function requestJson<T>(path: string, signal?: AbortSignal): Promise<TimedResult<T>> {
  const started = performance.now()
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  })

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`
    try {
      const errBody = await response.json()
      if (errBody?.error?.message) {
        message = String(errBody.error.message)
      }
    } catch {
      // Keep fallback status message.
    }
    throw new Error(message)
  }

  const data = (await response.json()) as T
  const latencyMs = Math.round((performance.now() - started) * 10) / 10
  return { data, latencyMs }
}

export function fetchHealth(signal?: AbortSignal): Promise<TimedResult<HealthResponse>> {
  return requestJson<HealthResponse>('/api/v1/health', signal)
}

export function fetchSystemOverview(
  signal?: AbortSignal,
): Promise<TimedResult<SystemOverviewResponse>> {
  return requestJson<SystemOverviewResponse>('/api/v1/system/overview', signal)
}

export function fetchArchitecture(
  signal?: AbortSignal,
): Promise<TimedResult<ArchitectureResponse>> {
  return requestJson<ArchitectureResponse>('/api/v1/system/architecture', signal)
}
