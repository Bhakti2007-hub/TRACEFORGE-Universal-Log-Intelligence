import React from 'react'

type BadgeTone = 'ok' | 'warn' | 'err' | 'neutral' | 'wine'

interface StatusBadgeProps {
  tone: BadgeTone
  label: string
  mono?: boolean
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  ok: 'bg-status-ok-bg text-status-ok border-status-ok-border',
  warn: 'bg-status-warn-bg text-status-warn border-status-warn-border',
  err: 'bg-status-err-bg text-status-err border-status-err-border',
  neutral: 'bg-subtle text-muted border-line',
  wine: 'bg-wine text-blush border-wine',
}

const DOT_CLASSES: Record<BadgeTone, string> = {
  ok: 'bg-status-ok',
  warn: 'bg-amber',
  err: 'bg-status-err',
  neutral: 'bg-muted',
  wine: 'bg-crimson',
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ tone, label, mono = false }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${TONE_CLASSES[tone]} ${mono ? 'font-mono' : ''}`}
  >
    <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]}`} aria-hidden="true" />
    {label}
  </span>
)
