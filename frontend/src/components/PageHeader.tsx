import React from 'react'

interface PageHeaderProps {
  eyebrow: string
  title: string
  description: string
  action?: React.ReactNode
}

export const PageHeader: React.FC<PageHeaderProps> = ({ eyebrow, title, description, action }) => (
  <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-wine">
        {eyebrow}
      </p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">{title}</h1>
      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
    </div>
    {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
  </div>
)
