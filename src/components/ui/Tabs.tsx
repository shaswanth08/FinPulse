import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

type Tab<T extends string> = {
  value: T
  label: string
  count?: number
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel,
  className,
}: {
  tabs: Tab<T>[]
  value: T
  onChange: (value: T) => void
  /** Names the group for screen readers, e.g. "Filter invoices by status". */
  ariaLabel?: string
  className?: string
}) {
  // These filter the list below rather than swapping panels, so they are
  // modelled as a radiogroup instead of a tablist with no tabpanel.
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn('relative flex gap-1 overflow-x-auto border-b border-line no-scrollbar', className)}
    >
      {tabs.map((tab) => {
        const isActive = tab.value === value
        return (
          <button
            key={tab.value}
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(tab.value)}
            className={cn(
              'relative shrink-0 px-3.5 pb-3 pt-2 text-[13.5px] font-semibold transition-colors duration-200',
              isActive ? 'text-ink' : 'text-ink-soft hover:text-ink-muted',
            )}
          >
            <span className="inline-flex items-center gap-1.5">
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[10.5px] font-bold num',
                    isActive ? 'bg-brand-100 text-brand-700' : 'bg-black/[0.05] text-ink-soft',
                  )}
                >
                  {tab.count}
                </span>
              )}
            </span>
            {isActive && (
              <motion.span
                layoutId="tab-underline"
                className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600"
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
