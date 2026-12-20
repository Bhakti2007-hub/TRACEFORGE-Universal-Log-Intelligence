import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ExternalLink, Menu, RefreshCw, X } from 'lucide-react'
import { BrandMark } from '../components/BrandMark'
import { StatusBadge } from '../components/StatusBadge'
import { API_DOCS_URL } from '../services/api'
import type { HealthResponse, NavSectionId } from '../types/system'
import { NAV_ITEMS } from './navigation'

interface AppShellProps {
  activeSection: NavSectionId
  onSelectSection: (section: NavSectionId) => void
  health: HealthResponse | null
  healthError: string | null
  latencyMs: number | null
  isRefreshing: boolean
  onRefresh: () => void
  children: React.ReactNode
}

const GROUPS = ['Core', 'Workspaces', 'Reference'] as const

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  onSelectSection,
  health,
  healthError,
  latencyMs,
  isRefreshing,
  onRefresh,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const currentItem = NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0]

  const handleNavClick = (id: NavSectionId) => {
    onSelectSection(id)
    setMobileMenuOpen(false)
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-oxblood text-blush">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-wine/70 px-5 py-4">
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="flex items-center gap-3 text-left focus-visible:outline-crimson"
        >
          <BrandMark className="h-9 w-9 shrink-0" />
          <div className="min-w-0">
            <div className="font-display text-base font-bold tracking-wider text-blush">
              TRACEFORGE
            </div>
            <div className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-amber">
              Log Processing Engine
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-[4px] p-1 text-blush/80 hover:bg-wine hover:text-blush lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {GROUPS.map((group) => {
          const items = NAV_ITEMS.filter((item) => item.group === group)
          return (
            <div key={group} className="mb-5 last:mb-0">
              <div className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-blush/45">
                {group}
              </div>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon
                  const isActive = item.id === activeSection
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`group relative flex w-full items-center justify-between gap-2 rounded-[4px] px-2.5 py-2 text-left text-[13px] transition-colors ${
                          isActive
                            ? 'bg-wine font-medium text-white'
                            : 'text-blush/78 hover:bg-wine/50 hover:text-white'
                        }`}
                      >
                        {isActive ? (
                          <span
                            className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r bg-crimson"
                            aria-hidden="true"
                          />
                        ) : null}
                        <span className="flex min-w-0 items-center gap-2.5 pl-1">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? 'text-crimson' : 'text-blush/55 group-hover:text-blush/85'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {!item.implemented ? (
                          <span className="shrink-0 rounded-[3px] border border-wine px-1.5 py-0.5 font-mono text-[9px] text-blush/55">
                            P{item.phase}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </nav>

      {/* Sidebar footer — phase & API link */}
      <div className="border-t border-wine/70 bg-[#1B0F14] px-4 py-3.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-blush/55">
            Build Stage
          </span>
          <span className="font-mono text-[11px] font-medium text-amber">Phase 1 / 9</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-[2px] bg-wine/60">
          <div className="h-full w-[11%] bg-crimson" />
        </div>
        <a
          href={API_DOCS_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-3 flex items-center justify-between rounded-[4px] border border-wine/90 bg-wine/40 px-2.5 py-1.5 font-mono text-[11px] text-blush/90 transition-colors hover:border-crimson hover:bg-wine"
        >
          <span>OpenAPI /docs</span>
          <ExternalLink className="h-3.5 w-3.5 text-amber" />
        </a>
      </div>
    </div>
  )

  const apiBadge = healthError ? (
    <StatusBadge tone="err" label="API Offline" mono />
  ) : health?.database_connected ? (
    <StatusBadge
      tone="ok"
      label={`API OK${latencyMs !== null ? ` · ${latencyMs}ms` : ''}`}
      mono
    />
  ) : health ? (
    <StatusBadge tone="warn" label="DB Degraded" mono />
  ) : (
    <StatusBadge tone="neutral" label="Connecting..." mono />
  )

  return (
    <div className="flex min-h-screen bg-blush text-ink">
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-oxblood/60 lg:hidden"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="fixed inset-y-0 left-0 z-50 w-64 shadow-2xl lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      {/* Main workspace column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top utility bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-[4px] border border-line p-1.5 text-ink hover:bg-subtle lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-muted sm:inline">
                TRACEFORGE
              </span>
              <span className="hidden text-line sm:inline">/</span>
              <span className="truncate font-medium text-ink">{currentItem.label}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {apiBadge}
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-subtle disabled:opacity-60"
              title="Refresh live backend status"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        {/* Scrollable main content */}
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer notice */}
        <footer className="border-t border-line bg-subtle px-4 py-3 text-[11px] text-muted sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Independent implementation inspired by SIH26156 (Universal Log Pre-processing
              Framework). Not an official NTRO product.
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.08em]">
              Crimson Protocol UI · Phase 1 Foundation
            </span>
          </div>
        </footer>
      </div>
    </div>
  )
}
