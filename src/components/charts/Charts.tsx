import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  RadialBar,
  RadialBarChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { ChartTooltip, type SeriesDef } from './ChartFrame'
import { cn, inrCompact } from '../../lib/utils'

const GRID = '#ECECF6'
const SURFACE = '#FFFFFF'
const TICK = { fontSize: 11, fill: '#8C8CA6' }

type Row = Record<string, string | number>

/** Recharts' generic tooltip props narrowed to what ChartTooltip consumes. */
type TooltipShape = {
  active?: boolean
  payload?: { dataKey?: string | number; value?: number | string; name?: string }[]
  label?: string | number
}

/**
 * Trend chart. Marks: 2px lines, ~10% area wash, ≥8px active markers with a
 * 2px surface ring, hairline solid gridlines. Crosshair + tooltip ship by
 * default — an SVG chart in a browser is interactive.
 */
export function TrendChart({
  data,
  series,
  labelKey,
  height = 260,
  yFormat = inrCompact,
  labelFormatter,
  area = true,
  /** Index from which the data becomes a forecast — renders a dashed continuation. */
  forecastFrom,
  forecastLabel = 'Forecast',
  bandKeys,
  refLines,
}: {
  data: Row[]
  series: SeriesDef[]
  labelKey: string
  height?: number
  yFormat?: (v: number) => string
  labelFormatter?: (l: string | number) => string
  area?: boolean
  forecastFrom?: number
  forecastLabel?: string
  /** [lowKey, highKey] renders a confidence band behind the lines. */
  bandKeys?: [string, string]
  refLines?: { y: number; label: string; color?: string }[]
}) {
  const Chart = area ? AreaChart : LineChart
  const forecastX = forecastFrom !== undefined ? (data[forecastFrom]?.[labelKey] as string) : undefined
  const lastX = data.length ? (data[data.length - 1]?.[labelKey] as string) : undefined

  return (
    <ResponsiveContainer width="100%" height={height}>
      <Chart data={data} margin={{ top: 12, right: 16, bottom: 4, left: 4 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.16} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0.01} />
            </linearGradient>
          ))}
        </defs>

        <CartesianGrid stroke={GRID} strokeWidth={1} vertical={false} />
        <XAxis dataKey={labelKey} tickLine={false} axisLine={false} tick={TICK} dy={8} minTickGap={12} />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={TICK}
          width={54}
          tickFormatter={(v: number) => yFormat(v)}
        />

        {forecastX && lastX ? (
          <ReferenceArea
            x1={forecastX}
            x2={lastX}
            fill="#6C3EF4"
            fillOpacity={0.045}
            label={{
              value: forecastLabel,
              position: 'insideTopRight',
              fill: '#8C8CA6',
              fontSize: 10.5,
              fontWeight: 600,
            }}
          />
        ) : null}

        {refLines?.map((r) => (
          <ReferenceLine
            key={r.label}
            y={r.y}
            stroke={r.color ?? '#D03B3B'}
            strokeWidth={1}
            strokeDasharray="4 4"
            label={{ value: r.label, position: 'insideBottomLeft', fill: '#8C8CA6', fontSize: 10.5 }}
          />
        ))}

        <Tooltip
          cursor={{ stroke: '#B4B4C8', strokeWidth: 1 }}
          content={(props) => (
            <ChartTooltip {...(props as unknown as TooltipShape)} series={series} labelFormatter={labelFormatter} />
          )}
        />

        {bandKeys && area ? (
          <>
            <Area
              type="monotone"
              dataKey={bandKeys[1]}
              stroke="none"
              fill={series[0]!.color}
              fillOpacity={0.1}
              isAnimationActive={false}
              activeDot={false}
            />
            <Area
              type="monotone"
              dataKey={bandKeys[0]}
              stroke="none"
              fill={SURFACE}
              fillOpacity={1}
              isAnimationActive={false}
              activeDot={false}
            />
          </>
        ) : null}

        {series.map((s, i) =>
          area ? (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              stroke={s.color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill={`url(#fill-${s.key})`}
              dot={false}
              activeDot={{ r: 4.5, strokeWidth: 2, stroke: SURFACE, fill: s.color }}
              animationDuration={900}
              animationBegin={i * 110}
            />
          ) : (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              stroke={s.color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              dot={false}
              activeDot={{ r: 4.5, strokeWidth: 2, stroke: SURFACE, fill: s.color }}
              animationDuration={900}
              animationBegin={i * 110}
            />
          ),
        )}
      </Chart>
    </ResponsiveContainer>
  )
}

/**
 * Custom stacked-segment shape: insets each segment by 1px top and bottom so
 * neighbours are separated by a 2px gap in the surface colour rather than by
 * a stroke. The topmost segment carries the 4px rounded data-end.
 */
function segmentPath(x: number, y: number, w: number, h: number, r: number) {
  if (h <= 0) return ''
  const rad = Math.min(r, h, w / 2)
  return `M${x},${y + h} L${x},${y + rad} Q${x},${y} ${x + rad},${y} L${x + w - rad},${y} Q${x + w},${y} ${x + w},${y + rad} L${x + w},${y + h} Z`
}

type ShapeProps = {
  x?: number
  y?: number
  width?: number
  height?: number
  fill?: string
  radius?: number
  gap?: number
}

function GappedBar({ x = 0, y = 0, width = 0, height = 0, fill, radius = 4, gap = 2 }: ShapeProps) {
  if (height <= 0 || width <= 0) return null
  const inset = Math.min(gap / 2, height / 2)
  const h = Math.max(0, height - inset)
  return <path d={segmentPath(x, y + inset, width, h, radius)} fill={fill} />
}

export function BarSeriesChart({
  data,
  series,
  labelKey,
  height = 260,
  yFormat = inrCompact,
  labelFormatter,
  stacked = false,
  horizontal = false,
  refLines,
}: {
  data: Row[]
  series: SeriesDef[]
  labelKey: string
  height?: number
  yFormat?: (v: number) => string
  labelFormatter?: (l: string | number) => string
  stacked?: boolean
  horizontal?: boolean
  refLines?: { y: number; label: string; color?: string }[]
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout={horizontal ? 'vertical' : 'horizontal'}
        margin={{ top: 12, right: 16, bottom: 4, left: horizontal ? 8 : 4 }}
        barGap={2}
        barCategoryGap="26%"
      >
        <CartesianGrid stroke={GRID} strokeWidth={1} vertical={horizontal} horizontal={!horizontal} />
        {horizontal ? (
          <>
            <XAxis type="number" tickLine={false} axisLine={false} tick={TICK} tickFormatter={(v: number) => yFormat(v)} />
            <YAxis
              type="category"
              dataKey={labelKey}
              tickLine={false}
              axisLine={false}
              tick={TICK}
              width={104}
            />
          </>
        ) : (
          <>
            <XAxis dataKey={labelKey} tickLine={false} axisLine={false} tick={TICK} dy={8} minTickGap={8} />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={TICK}
              width={54}
              tickFormatter={(v: number) => yFormat(v)}
            />
          </>
        )}

        {/* In a horizontal layout the value axis is X, so the threshold line
            has to be anchored there rather than on the category axis. */}
        {refLines?.map((r) =>
          horizontal ? (
            <ReferenceLine
              key={r.label}
              x={r.y}
              stroke={r.color ?? '#D03B3B'}
              strokeWidth={1}
              strokeDasharray="4 4"
              label={{ value: r.label, position: 'top', fill: '#8C8CA6', fontSize: 10.5 }}
            />
          ) : (
            <ReferenceLine
              key={r.label}
              y={r.y}
              stroke={r.color ?? '#D03B3B'}
              strokeWidth={1}
              strokeDasharray="4 4"
              label={{ value: r.label, position: 'insideTopLeft', fill: '#8C8CA6', fontSize: 10.5 }}
            />
          ),
        )}

        <Tooltip
          cursor={{ fill: 'rgba(108,62,244,0.05)' }}
          content={(props) => (
            <ChartTooltip {...(props as unknown as TooltipShape)} series={series} labelFormatter={labelFormatter} />
          )}
        />

        {series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            stackId={stacked ? 'a' : undefined}
            fill={s.color}
            maxBarSize={24}
            shape={(props: object) => <GappedBar {...(props as ShapeProps)} fill={s.color} radius={4} gap={2} />}
            animationDuration={800}
            animationBegin={i * 90}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}

export function DonutChart({
  data,
  height = 220,
  centerLabel,
  centerValue,
}: {
  data: { name: string; value: number; color: string }[]
  height?: number
  centerLabel?: string
  centerValue?: string
}) {
  const series: SeriesDef[] = data.map((d) => ({
    key: d.name,
    label: d.name,
    color: d.color,
    format: inrCompact,
  }))
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Tooltip
            content={(props) => {
              const p = props as unknown as { active?: boolean; payload?: { name?: string; value?: number }[] }
              if (!p.active || !p.payload?.length) return null
              const item = p.payload[0]!
              const s = series.find((x) => x.key === item.name)
              if (!s) return null
              return (
                <div className="pointer-events-none rounded-xl border border-line bg-white/97 p-3 shadow-lift">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} aria-hidden />
                    <span className="text-[12px] text-ink-muted">{s.label}</span>
                  </div>
                  <p className="mt-1 text-[14px] font-semibold text-ink num">{inrCompact(item.value ?? 0)}</p>
                </div>
              )
            }}
          />
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="64%"
            outerRadius="92%"
            paddingAngle={2}
            stroke="none"
            animationDuration={850}
          >
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      {centerValue ? (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[20px] font-bold tracking-[-0.02em] text-ink">{centerValue}</span>
          {centerLabel ? <span className="mt-0.5 text-[11.5px] text-ink-soft">{centerLabel}</span> : null}
        </div>
      ) : null}
    </div>
  )
}

export function Sparkline({
  data,
  color = '#6C3EF4',
  height = 36,
  className,
}: {
  data: number[]
  color?: string
  height?: number
  className?: string
}) {
  if (data.length < 2) return null
  const min = Math.min(...data)
  const max = Math.max(...data)
  const span = max - min || 1
  const w = 100
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w
    const y = height - ((v - min) / span) * (height - 6) - 3
    return [x, y] as const
  })
  const d = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ')
  const last = pts[pts.length - 1]!

  return (
    <svg
      viewBox={`0 0 ${w} ${height}`}
      preserveAspectRatio="none"
      className={cn('w-full overflow-visible', className)}
      style={{ height }}
      aria-hidden
    >
      <motion.path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      />
      <circle cx={last[0]} cy={last[1]} r={3} fill={color} stroke={SURFACE} strokeWidth={2} />
    </svg>
  )
}

/**
 * Health-score gauge. The fill carries severity; the track is a lighter step
 * of the same ramp so state reads across the whole arc.
 */
export function ScoreGauge({
  score,
  max = 100,
  size = 200,
  label,
  band,
}: {
  score: number
  max?: number
  size?: number
  label?: string
  band?: string
}) {
  const pct = Math.min(1, Math.max(0, score / max))
  const tone =
    score >= 80
      ? { fill: '#0CA30C', track: '#CDF3D9' }
      : score >= 60
        ? { fill: '#6C3EF4', track: '#E6DEFF' }
        : score >= 40
          ? { fill: '#FAB219', track: '#FBE7BC' }
          : { fill: '#D03B3B', track: '#F7CFCF' }

  const r = size / 2 - 14
  const circ = Math.PI * r // half circle
  const cx = size / 2
  const cy = size / 2 + 4

  return (
    <div className="relative mx-auto" style={{ width: size, height: size * 0.66 }}>
      <svg width={size} height={size * 0.66} viewBox={`0 0 ${size} ${size * 0.66}`} role="img" aria-label={`Score ${score} out of ${max}`}>
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={tone.track}
          strokeWidth={13}
          strokeLinecap="round"
        />
        <motion.path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={tone.fill}
          strokeWidth={13}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          whileInView={{ strokeDashoffset: circ * (1 - pct) }}
          viewport={{ once: true }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
        <span className="text-[38px] font-bold leading-none tracking-[-0.035em] text-ink">{Math.round(score)}</span>
        {band ? (
          <span className="mt-1.5 text-[12.5px] font-semibold" style={{ color: tone.fill }}>
            {band}
          </span>
        ) : null}
        {label ? <span className="mt-0.5 text-[11.5px] text-ink-soft">{label}</span> : null}
      </div>
    </div>
  )
}

export function RadialBreakdown({
  data,
  height = 220,
}: {
  data: { name: string; value: number; color: string }[]
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadialBarChart
        data={data}
        innerRadius="32%"
        outerRadius="98%"
        startAngle={90}
        endAngle={-270}
        barSize={11}
      >
        <RadialBar dataKey="value" cornerRadius={6} background={{ fill: '#F1F1F9' }} animationDuration={900}>
          {data.map((d) => (
            <Cell key={d.name} fill={d.color} />
          ))}
        </RadialBar>
        <Tooltip
          content={(props) => {
            const p = props as unknown as {
              active?: boolean
              payload?: { payload?: { name: string; value: number; color: string } }[]
            }
            if (!p.active || !p.payload?.length) return null
            const item = p.payload[0]?.payload
            if (!item) return null
            return (
              <div className="pointer-events-none rounded-xl border border-line bg-white/97 p-3 shadow-lift">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: item.color }} aria-hidden />
                  <span className="text-[12px] text-ink-muted">{item.name}</span>
                </div>
                <p className="mt-1 text-[14px] font-semibold text-ink num">{item.value}/100</p>
              </div>
            )
          }}
        />
      </RadialBarChart>
    </ResponsiveContainer>
  )
}

export function Heatmap({
  rows,
  cols,
  values,
  colorFor,
  format,
  caption,
}: {
  rows: string[]
  cols: string[]
  /** values[rowIndex][colIndex] */
  values: number[][]
  colorFor: (v: number, max: number) => string
  format: (v: number) => string
  caption?: string
}) {
  const max = Math.max(...values.flat())
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-[2px]">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr>
            <th className="w-16" />
            {cols.map((c) => (
              <th key={c} className="pb-1.5 text-center text-[10.5px] font-semibold text-ink-soft">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={r}>
              <th scope="row" className="pr-2 text-right text-[11px] font-medium text-ink-muted">
                {r}
              </th>
              {cols.map((c, ci) => {
                const v = values[ri]?.[ci] ?? 0
                const strong = v / max > 0.62
                return (
                  <td key={c} className="p-0">
                    <div
                      className="grid h-9 place-items-center rounded-md text-[10.5px] font-semibold num"
                      style={{ background: colorFor(v, max), color: strong ? '#fff' : '#0B0B14' }}
                      title={`${r} · ${c}: ${format(v)}`}
                    >
                      {format(v)}
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Meter({
  value,
  max = 100,
  tone = 'brand',
  height = 8,
  children,
}: {
  value: number
  max?: number
  tone?: 'brand' | 'teal' | 'good' | 'warning' | 'critical'
  height?: number
  children?: ReactNode
}) {
  const colors = {
    brand: { fill: '#6C3EF4', track: '#E6DEFF' },
    teal: { fill: '#0D9488', track: '#C7F3ED' },
    good: { fill: '#0CA30C', track: '#CDF3D9' },
    warning: { fill: '#FAB219', track: '#FBE7BC' },
    critical: { fill: '#D03B3B', track: '#F7CFCF' },
  }[tone]
  return (
    <div>
      <div
        className="w-full overflow-hidden rounded-full"
        style={{ background: colors.track, height }}
        role="meter"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ background: colors.fill }}
          initial={{ width: 0 }}
          whileInView={{ width: `${Math.min(100, (value / max) * 100)}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      {children}
    </div>
  )
}
