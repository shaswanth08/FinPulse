import type { ReactNode } from 'react'
import { AlertOctagon, AlertTriangle, CheckCircle2, Info, TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '../../lib/utils'

type Tone = 'brand' | 'teal' | 'neutral' | 'good' | 'warning' | 'serious' | 'critical'

const TONES: Record<Tone, string> = {
  brand: 'bg-brand-50 text-brand-700 ring-brand-100',
  teal: 'bg-teal-50 text-teal-700 ring-teal-100',
  neutral: 'bg-black/[0.04] text-ink-muted ring-black/[0.04]',
  good: 'bg-grow-50 text-[#0b6b2c] ring-grow-100',
  warning: 'bg-[#FFF6E2] text-[#8A5A00] ring-[#FBE7BC]',
  serious: 'bg-[#FEEEE7] text-[#96401D] ring-[#FBD9CB]',
  critical: 'bg-[#FDECEC] text-[#95201F] ring-[#F7CFCF]',
}

export function Badge({
  tone = 'neutral',
  children,
  icon,
  className,
}: {
  tone?: Tone
  children: ReactNode
  icon?: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold leading-none ring-1 ring-inset',
        TONES[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  )
}

const SEVERITY_ICON = {
  good: CheckCircle2,
  warning: AlertTriangle,
  serious: AlertTriangle,
  critical: AlertOctagon,
  info: Info,
} as const

export type Severity = keyof typeof SEVERITY_ICON

const SEVERITY_TONE: Record<Severity, Tone> = {
  good: 'good',
  warning: 'warning',
  serious: 'serious',
  critical: 'critical',
  info: 'brand',
}

/**
 * Status is never carried by colour alone — every severity badge ships an icon
 * and a text label alongside its hue.
 */
export function SeverityBadge({
  severity,
  label,
  className,
}: {
  severity: Severity
  label: string
  className?: string
}) {
  const Icon = SEVERITY_ICON[severity]
  return (
    <Badge tone={SEVERITY_TONE[severity]} icon={<Icon className="h-3.5 w-3.5" aria-hidden />} className={className}>
      {label}
    </Badge>
  )
}

/** Signed change vs a named period. Direction × whether up is good sets the hue. */
export function Delta({
  value,
  suffix = '%',
  period,
  invert = false,
  className,
}: {
  value: number
  suffix?: string
  period?: string
  /** true when a rise is bad (expenses, risk, days-outstanding). */
  invert?: boolean
  className?: string
}) {
  const up = value >= 0
  const good = invert ? !up : up
  const Icon = up ? TrendingUp : TrendingDown
  return (
    <span
      className={cn('inline-flex items-center gap-1 text-[12.5px] font-semibold num', className)}
      style={{ color: good ? 'var(--success-text)' : 'var(--status-critical)' }}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {up ? '+' : ''}
      {value.toFixed(1)}
      {suffix}
      {period ? <span className="font-medium text-ink-soft"> {period}</span> : null}
    </span>
  )
}

/** Small coloured dot used as the identity key beside text. Text stays in ink. */
export function Dot({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('inline-block h-2.5 w-2.5 shrink-0 rounded-full', className)}
      style={{ background: color }}
    />
  )
}
