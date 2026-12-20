import React, { useCallback, useEffect, useState } from 'react'
import { AppShell } from './layouts/AppShell'
import { NAV_ITEMS } from './layouts/navigation'
import { DocumentationPage } from './pages/DocumentationPage'
import { OverviewPage } from './pages/OverviewPage'
import { PhaseContractPage } from './pages/PhaseContractPage'
import { fetchHealth, fetchSystemOverview } from './services/api'
import type { HealthResponse, NavSectionId, SystemOverviewResponse } from './types/system'

export const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<NavSectionId>('overview')
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [overview, setOverview] = useState<SystemOverviewResponse | null>(null)
  const [latencyMs, setLatencyMs] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const refreshSystemState = useCallback(async (signal?: AbortSignal, manual = false) => {
    if (manual) {
      setIsRefreshing(true)
    } else {
      setLoading(true)
    }
    setError(null)
    try {
      const [healthRes, overviewRes] = await Promise.all([
        fetchHealth(signal),
        fetchSystemOverview(signal),
      ])
      setHealth(healthRes.data)
      setOverview(overviewRes.data)
      setLatencyMs(healthRes.latencyMs)
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError((err as Error).message || 'Unable to reach TRACEFORGE backend API.')
        setHealth(null)
        setLatencyMs(null)
      }
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void refreshSystemState(controller.signal, false)
    return () => controller.abort()
  }, [refreshSystemState])

  const currentItem = NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0]

  const renderContent = () => {
    if (activeSection === 'overview') {
      return (
        <OverviewPage
          overview={overview}
          health={health}
          latencyMs={latencyMs}
          loading={loading}
          error={error}
          onRetry={() => void refreshSystemState(undefined, true)}
          onNavigate={setActiveSection}
        />
      )
    }
    if (activeSection === 'docs') {
      return <DocumentationPage />
    }
    return <PhaseContractPage item={currentItem} onNavigate={setActiveSection} />
  }

  return (
    <AppShell
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      health={health}
      healthError={error}
      latencyMs={latencyMs}
      isRefreshing={isRefreshing}
      onRefresh={() => void refreshSystemState(undefined, true)}
    >
      {renderContent()}
    </AppShell>
  )
}

export default App
