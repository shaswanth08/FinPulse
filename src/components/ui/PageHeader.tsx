import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export function PageHeader({
  title,
  subtitle,
  actions,
  eyebrow,
  className,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
  eyebrow?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-4 md:flex-row md:items-end md:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow && <div className="mb-2">{eyebrow}</div>}
        <h1 className="text-[26px] font-bold tracking-[-0.03em] text-ink sm:text-[30px]">{title}</h1>
        {subtitle && (
          <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-ink-muted text-pretty">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  )
}

/** Small uppercase heading used to label sections inside a card. */
export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={cn('text-[11.5px] font-bold uppercase tracking-[0.09em] text-ink-soft', className)}>
      {children}
    </h2>
  )
}
