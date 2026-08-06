import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

type InsightTone = 'brand' | 'good' | 'warning' | 'critical' | 'teal'

const SURFACES: Record<InsightTone, string> = {
  brand: 'border-brand-100 bg-brand-50/50',
  good: 'border-grow-200 bg-grow-50/60',
  warning: 'border-[#FBE7BC] bg-[#FFF6E2]/70',
  critical: 'border-[#F7CFCF] bg-[#FDECEC]/70',
  teal: 'border-teal-200 bg-teal-50/60',
}

const EYEBROWS: Record<InsightTone, string> = {
  brand: 'text-brand-700',
  good: 'text-[#0b6b2c]',
  warning: 'text-[#8A5A00]',
  critical: 'text-[#95201F]',
  teal: 'text-teal-700',
}

/** A single finding with its headline impact — used across the signal modules. */
export function InsightCard({
  eyebrow,
  title,
  body,
  metric,
  metricLabel,
  tone = 'brand',
  action,
  icon,
  className,
}: {
  eyebrow?: string
  title: string
  body: string
  metric?: string
  metricLabel?: string
  tone?: InsightTone
  action?: ReactNode
  icon?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('rounded-2xl border p-4', SURFACES[tone], className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <p
              className={cn(
                'flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.07em]',
                EYEBROWS[tone],
              )}
            >
              {icon}
              {eyebrow}
            </p>
          )}
          <p className="mt-1.5 text-[14px] font-semibold leading-snug text-ink text-pretty">{title}</p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted text-pretty">{body}</p>
        </div>

        {metric && (
          <div className="shrink-0 text-right">
            <p className="text-[19px] font-bold tracking-[-0.025em] text-ink num">{metric}</p>
            {metricLabel && <p className="mt-0.5 text-[11px] text-ink-soft">{metricLabel}</p>}
          </div>
        )}
      </div>
      {action && <div className="mt-3.5">{action}</div>}
    </div>
  )
}
