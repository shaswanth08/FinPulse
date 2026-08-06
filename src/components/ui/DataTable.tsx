import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type Column<T> = {
  key: string
  header: string
  /** Right-align numeric columns; they also get tabular figures. */
  numeric?: boolean
  width?: string
  hideBelow?: 'sm' | 'md' | 'lg'
  render: (row: T, index: number) => ReactNode
}

const HIDE = {
  sm: 'hidden sm:table-cell',
  md: 'hidden md:table-cell',
  lg: 'hidden lg:table-cell',
} as const

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  empty,
  caption,
  className,
  dense,
}: {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T, index: number) => string
  onRowClick?: (row: T) => void
  empty?: ReactNode
  caption?: string
  className?: string
  dense?: boolean
}) {
  if (!rows.length && empty) return <>{empty}</>

  return (
    <div className={cn('w-full overflow-x-auto', className)}>
      <table className="w-full min-w-[560px] border-collapse text-left">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr className="border-b border-line">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                style={{ width: c.width }}
                className={cn(
                  'whitespace-nowrap px-4 pb-2.5 pt-1 text-[11.5px] font-semibold uppercase tracking-[0.055em] text-ink-soft',
                  c.numeric && 'text-right',
                  c.hideBelow && HIDE[c.hideBelow],
                )}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={rowKey(row, i)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                'border-b border-line-soft transition-colors duration-150 last:border-0',
                onRowClick && 'cursor-pointer hover:bg-brand-50/40',
              )}
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={cn(
                    'px-4 align-middle text-[13.5px] text-ink',
                    dense ? 'py-2.5' : 'py-3.5',
                    c.numeric && 'text-right num',
                    c.hideBelow && HIDE[c.hideBelow],
                  )}
                >
                  {c.render(row, i)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Two-line cell: a strong primary line over a muted secondary line. */
export function CellStack({
  primary,
  secondary,
  leading,
}: {
  primary: ReactNode
  secondary?: ReactNode
  leading?: ReactNode
}) {
  return (
    <div className="flex items-center gap-3">
      {leading}
      <div className="min-w-0">
        <div className="truncate font-medium text-ink">{primary}</div>
        {secondary ? <div className="truncate text-[12px] text-ink-soft">{secondary}</div> : null}
      </div>
    </div>
  )
}
