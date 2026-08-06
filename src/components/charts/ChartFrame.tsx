import { useState } from 'react'
import type { ReactNode } from 'react'
import { BarChart3, Table2 } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Dot } from '../ui/Badge'

export type SeriesDef = {
  key: string
  label: string
  color: string
  /** Formats this series' values in the tooltip and the table view. */
  format?: (v: number) => string
}

/**
 * The shell every chart in the product renders inside.
 *
 * It guarantees the three things the palette's contrast WARN obliges:
 * a legend whenever there are two or more series, a tooltip, and a table
 * view — so identity and value are never carried by hue alone.
 */
export function ChartFrame({
  title,
  subtitle,
  series,
  rows,
  labelKey,
  labelHeader = 'Period',
  action,
  children,
  className,
  bodyClassName,
  footnote,
}: {
  title: string
  subtitle?: string
  series: SeriesDef[]
  /** Backing data — powers the table view. */
  rows?: Record<string, string | number>[]
  labelKey?: string
  labelHeader?: string
  action?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
  footnote?: string
}) {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const canTable = Boolean(rows?.length && labelKey)

  return (
    <figure className={cn('flex flex-col rounded-3xl border border-white/70 bg-white/80 shadow-card backdrop-blur-xl', className)}>
      <figcaption className="flex flex-wrap items-start justify-between gap-3 px-5 pb-3 pt-5 sm:px-6">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{title}</h3>
          {subtitle ? (
            <p className="mt-0.5 text-[13px] leading-snug text-ink-muted text-pretty">{subtitle}</p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {action}
          {canTable ? (
            <div className="flex items-center gap-0.5 rounded-lg border border-line bg-white p-0.5">
              <button
                onClick={() => setView('chart')}
                aria-label="Show chart view"
                aria-pressed={view === 'chart'}
                className={cn(
                  'grid h-6 w-6 place-items-center rounded-md transition-colors',
                  view === 'chart' ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink',
                )}
              >
                <BarChart3 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setView('table')}
                aria-label="Show data table"
                aria-pressed={view === 'table'}
                className={cn(
                  'grid h-6 w-6 place-items-center rounded-md transition-colors',
                  view === 'table' ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink',
                )}
              >
                <Table2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : null}
        </div>
      </figcaption>

      {/* Legend — always present for two or more series; a single series is
          named by the title, so a one-swatch box would only restate it. */}
      {series.length > 1 && view === 'chart' ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 pb-3 sm:px-6">
          {series.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-muted">
              <Dot color={s.color} />
              {s.label}
            </span>
          ))}
        </div>
      ) : null}

      <div className={cn('min-w-0 flex-1 px-1 pb-4 sm:px-2', bodyClassName)}>
        {view === 'chart' ? (
          children
        ) : (
          <TableView series={series} rows={rows ?? []} labelKey={labelKey!} labelHeader={labelHeader} />
        )}
      </div>

      {footnote ? (
        <p className="border-t border-line-soft px-5 py-3 text-[11.5px] leading-relaxed text-ink-soft sm:px-6">
          {footnote}
        </p>
      ) : null}
    </figure>
  )
}

function TableView({
  series,
  rows,
  labelKey,
  labelHeader,
}: {
  series: SeriesDef[]
  rows: Record<string, string | number>[]
  labelKey: string
  labelHeader: string
}) {
  return (
    <div className="max-h-[300px] overflow-auto px-4">
      <table className="w-full border-collapse text-left">
        <thead className="sticky top-0 bg-white">
          <tr className="border-b border-line">
            <th className="whitespace-nowrap py-2 pr-4 text-[11px] font-semibold uppercase tracking-[0.055em] text-ink-soft">
              {labelHeader}
            </th>
            {series.map((s) => (
              <th
                key={s.key}
                className="whitespace-nowrap py-2 pl-4 text-right text-[11px] font-semibold uppercase tracking-[0.055em] text-ink-soft"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Dot color={s.color} />
                  {s.label}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line-soft last:border-0">
              <td className="whitespace-nowrap py-2 pr-4 text-[12.5px] font-medium text-ink">{r[labelKey]}</td>
              {series.map((s) => (
                <td key={s.key} className="py-2 pl-4 text-right text-[12.5px] text-ink-muted num">
                  {typeof r[s.key] === 'number'
                    ? (s.format ?? ((v: number) => v.toLocaleString('en-IN')))(r[s.key] as number)
                    : (r[s.key] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Shared tooltip body — values in ink, identity carried by the swatch. */
export function ChartTooltip({
  active,
  payload,
  label,
  series,
  labelFormatter,
}: {
  active?: boolean
  payload?: { dataKey?: string | number; value?: number | string; name?: string }[]
  label?: string | number
  series: SeriesDef[]
  labelFormatter?: (l: string | number) => string
}) {
  if (!active || !payload?.length) return null
  const shown = payload.filter((p) => series.some((s) => s.key === p.dataKey))
  if (!shown.length) return null

  return (
    <div className="pointer-events-none min-w-[168px] rounded-xl border border-line bg-white/97 p-3 shadow-lift backdrop-blur-xl">
      <p className="text-[11.5px] font-semibold uppercase tracking-[0.05em] text-ink-soft">
        {labelFormatter && label !== undefined ? labelFormatter(label) : label}
      </p>
      <ul className="mt-2 space-y-1.5">
        {shown.map((p) => {
          const s = series.find((x) => x.key === p.dataKey)!
          const v = typeof p.value === 'number' ? p.value : Number(p.value ?? 0)
          return (
            <li key={s.key} className="flex items-center justify-between gap-5">
              <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-muted">
                <Dot color={s.color} />
                {s.label}
              </span>
              <span className="text-[12.5px] font-semibold text-ink num">
                {(s.format ?? ((n: number) => n.toLocaleString('en-IN')))(v)}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
