import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Sparkline } from '../charts/Charts'
import { AnimatedNumber } from '../ui/AnimatedNumber'
import { Delta } from '../ui/Badge'
import { cn } from '../../lib/utils'

type MetricCardProps = {
  label: string
  value: number
  format: (value: number) => string
  /** Signed change against `deltaPeriod`. */
  delta?: number
  deltaPeriod?: string
  /** Set when a rise is bad — expenses, risk, days outstanding. */
  deltaInvert?: boolean
  trend?: number[]
  trendColor?: string
  icon?: ReactNode
  footer?: ReactNode
  /** Turns the whole card into a link to the detail view. */
  to?: string
  /** Colour of the top rule, used to tie the card to its series. */
  accent?: string
  className?: string
}

/** Headline figure with an optional delta and 12-point sparkline. */
export function MetricCard({
  label,
  value,
  format,
  delta,
  deltaPeriod,
  deltaInvert,
  trend,
  trendColor = '#6C3EF4',
  icon,
  footer,
  to,
  accent,
  className,
}: MetricCardProps) {
  const content = (
    <>
      {accent && (
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-[3px] rounded-t-3xl"
          style={{ background: accent }}
        />
      )}

      <div className="flex items-start justify-between gap-3">
        <p className="text-[12.5px] font-medium text-ink-muted">{label}</p>
        {icon && (
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-black/[0.035] text-ink-soft">
            {icon}
          </span>
        )}
      </div>

      {/* Proportional figures: tabular-nums makes a display-size number look loose. */}
      <p className="mt-2.5 text-[27px] font-bold leading-none tracking-[-0.032em] text-ink">
        <AnimatedNumber value={value} format={format} />
      </p>

      <div className="mt-3.5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          {delta !== undefined && <Delta value={delta} period={deltaPeriod} invert={deltaInvert} />}
          {footer && <div className="mt-1 text-[12px] text-ink-soft">{footer}</div>}
        </div>
        {trend && trend.length > 1 && (
          <div className="w-20 shrink-0">
            <Sparkline data={trend} color={trendColor} height={30} />
          </div>
        )}
      </div>
    </>
  )

  const surface = cn(
    'relative overflow-hidden rounded-3xl border border-white/70 bg-white/85 p-5 shadow-card backdrop-blur-xl',
    className,
  )

  if (!to) return <div className={surface}>{content}</div>

  return (
    <Link
      to={to}
      className={cn(
        surface,
        'group block transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift',
      )}
    >
      {content}
      <ArrowUpRight
        className="absolute right-4 top-4 h-3.5 w-3.5 text-ink-faint opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        aria-hidden
      />
    </Link>
  )
}

/** Grid that fades its metric cards in with a stagger. */
export function MetricGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
      className={cn('grid gap-4 sm:grid-cols-2 xl:grid-cols-4', className)}
    >
      {children}
    </motion.div>
  )
}

export function MetricGridItem({ children }: { children: ReactNode }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
      }}
    >
      {children}
    </motion.div>
  )
}
