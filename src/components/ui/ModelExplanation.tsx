import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

export type ModelDriver = {
  label: string
  /** Relative contribution, 0–100. */
  weight: number
  direction: 'up' | 'down'
}

/**
 * Shows the drivers behind a model output and how strongly each contributed.
 * Every forecast, risk and recommendation in the product renders one of these,
 * so a number is never presented without its reasoning.
 */
export function ModelExplanation({
  drivers,
  confidence,
  model,
  className,
}: {
  drivers: ModelDriver[]
  confidence: number
  model?: string
  className?: string
}) {
  return (
    <div className={cn('rounded-2xl border border-brand-100 bg-brand-50/50 p-4', className)}>
      <div className="flex items-center justify-between gap-4">
        <p className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-brand-700">
          What drives this
        </p>
        <span className="text-[11.5px] font-semibold text-brand-700 num">{confidence}% confidence</span>
      </div>

      <ul className="mt-3 space-y-2.5">
        {drivers.map((driver) => (
          <li key={driver.label} className="flex items-center gap-3">
            <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-muted">{driver.label}</span>
            <div className="h-1.5 w-24 shrink-0 overflow-hidden rounded-full bg-brand-100">
              <motion.div
                className="h-full rounded-full"
                style={{ background: driver.direction === 'up' ? '#6C3EF4' : '#8C8CA6' }}
                initial={{ width: 0 }}
                whileInView={{ width: `${driver.weight}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <span className="w-9 shrink-0 text-right text-[11.5px] font-semibold text-ink-soft num">
              {driver.weight}%
            </span>
          </li>
        ))}
      </ul>

      {model && (
        <p className="mt-3 border-t border-brand-100 pt-2.5 text-[11px] text-ink-soft">{model}</p>
      )}
    </div>
  )
}
