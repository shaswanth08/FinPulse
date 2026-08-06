import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  CalendarHeart,
  FlaskConical,
  Landmark,
  Package,
  RotateCcw,
  Save,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, Delta } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { TrendChart } from '../../components/charts/Charts'
import { OPERATING_FLOOR, cashFlowForecast, scenarioPresets, simulatorBaseline } from '../../data/forecast'
import { SERIES_HEX, STATUS_HEX } from '../../lib/viz'
import { clamp, cn, inr, inrCompact } from '../../lib/utils'

type Levers = {
  salesChange: number
  expenseChange: number
  newLoan: number
  inventorySpend: number
  festivalBoost: number
}

const DEFAULTS: Levers = {
  salesChange: 0,
  expenseChange: 0,
  newLoan: 0,
  inventorySpend: 0,
  festivalBoost: 0,
}

const LOAN_TENURE_MONTHS = 24
const LOAN_RATE = 13.5

/** Standard reducing-balance EMI. */
function emiFor(principal: number) {
  if (principal <= 0) return 0
  const r = LOAN_RATE / 12 / 100
  const n = LOAN_TENURE_MONTHS
  return Math.round((principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1))
}

/** The forecast months only — the simulator never rewrites history. */
const FORECAST_MONTHS = cashFlowForecast.filter((r) => r.isForecast)

/** Festival weighting: October and November carry the bulk of seasonal demand. */
const FESTIVAL_WEIGHT = [0.4, 1.0, 1.6, 0.5, 0.9]

export default function Simulator() {
  const { push } = useToast()
  const [levers, setLevers] = useState<Levers>(DEFAULTS)
  const [activePreset, setActivePreset] = useState<string | null>(null)

  const set = (key: keyof Levers) => (value: number) => {
    setLevers((l) => ({ ...l, [key]: value }))
    setActivePreset(null)
  }

  const newEmi = emiFor(levers.newLoan)

  const projection = useMemo(() => {
    let closing = simulatorBaseline.cashBalance
    let baseClosing = simulatorBaseline.cashBalance

    return FORECAST_MONTHS.map((m, i) => {
      const seasonal = 1 + (levers.festivalBoost / 100) * (FESTIVAL_WEIGHT[i] ?? 0.5)
      const revenueFactor = (1 + levers.salesChange / 100) * seasonal
      const expenseFactor = 1 + levers.expenseChange / 100

      // Decompose the model's net figure into its revenue and expense sides so
      // each lever moves the right component rather than the net directly.
      const baseRevenue = simulatorBaseline.monthlyRevenue
      const baseExpense = baseRevenue - m.predicted

      const revenue = baseRevenue * revenueFactor
      const expense = baseExpense * expenseFactor + newEmi + (i === 0 ? levers.inventorySpend : 0)
      const net = Math.round(revenue - expense)

      closing += net
      baseClosing += m.predicted

      return {
        month: m.month,
        scenario: Math.round(closing),
        baseline: Math.round(baseClosing),
        net,
        baseNet: m.predicted,
      }
    })
  }, [levers, newEmi])

  const last = projection[projection.length - 1]!
  const trough = projection.reduce((min, p) => (p.scenario < min.scenario ? p : min))
  const baseTrough = projection.reduce((min, p) => (p.baseline < min.baseline ? p : min))
  const delta = last.scenario - last.baseline
  const deltaPct = (delta / last.baseline) * 100

  const monthlyNetAvg = projection.reduce((a, p) => a + p.net, 0) / projection.length
  const runway = monthlyNetAvg >= 0 ? Infinity : simulatorBaseline.cashBalance / Math.abs(monthlyNetAvg)

  // Health score responds to the levers through cash headroom and debt load.
  const healthDelta = Math.round(
    clamp(
      (trough.scenario - baseTrough.scenario) / 30_000 - (newEmi / 8_000) + levers.salesChange / 5,
      -22,
      22,
    ),
  )
  const projectedHealth = clamp(simulatorBaseline.healthScore + healthDelta, 0, 100)

  const dirty = JSON.stringify(levers) !== JSON.stringify(DEFAULTS)

  const applyPreset = (id: string) => {
    const preset = scenarioPresets.find((p) => p.id === id)!
    setLevers(preset.deltas)
    setActivePreset(id)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <Badge tone="brand" icon={<FlaskConical className="h-3 w-3" />}>
            Live model · recalculates as you move a slider
          </Badge>
        }
        title="What-If Business Simulator"
        subtitle="Move a lever and the same forecast model re-runs against your assumptions. The baseline line never changes, so you can always see what the decision actually costs or earns."
        actions={
          <>
            <Button
              variant="ghost"
              icon={<RotateCcw className="h-4 w-4" />}
              disabled={!dirty}
              onClick={() => {
                setLevers(DEFAULTS)
                setActivePreset(null)
              }}
            >
              Reset
            </Button>
            <Button
              icon={<Save className="h-4 w-4" />}
              onClick={() =>
                push({
                  tone: 'success',
                  title: 'Scenario saved',
                  body: 'Saved to your scenario library. You can compare it against future forecasts.',
                })
              }
            >
              Save scenario
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap gap-2.5">
        {scenarioPresets.map((p) => (
          <button
            key={p.id}
            onClick={() => applyPreset(p.id)}
            className={cn(
              'group flex max-w-xs flex-col rounded-2xl border px-4 py-3 text-left transition-colors duration-200',
              activePreset === p.id
                ? 'border-brand-300 bg-brand-50 ring-4 ring-brand-500/10'
                : 'border-line bg-white hover:border-brand-200',
            )}
          >
            <span className="text-[13px] font-semibold text-ink">{p.name}</span>
            <span className="mt-0.5 text-[11.5px] leading-snug text-ink-soft text-pretty">
              {p.description}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <Card className="h-fit">
          <CardHeader title="Assumptions" subtitle="Everything else stays at the model baseline" />
          <CardBody className="space-y-6 pt-0">
            <Slider
              label="Sales change"
              icon={<TrendingUp className="h-3.5 w-3.5" />}
              value={levers.salesChange}
              onChange={set('salesChange')}
              min={-30}
              max={40}
              step={1}
              format={(v) => `${v > 0 ? '+' : ''}${v}%`}
              hint={`${inr(Math.round(simulatorBaseline.monthlyRevenue * (1 + levers.salesChange / 100)))} / month`}
              accent={SERIES_HEX[0]}
            />
            <Slider
              label="Operating cost change"
              icon={<Wallet className="h-3.5 w-3.5" />}
              value={levers.expenseChange}
              onChange={set('expenseChange')}
              min={-20}
              max={40}
              step={1}
              format={(v) => `${v > 0 ? '+' : ''}${v}%`}
              hint="Applied to variable and fixed cost together"
              accent={SERIES_HEX[1]}
            />
            <Slider
              label="New loan"
              icon={<Landmark className="h-3.5 w-3.5" />}
              value={levers.newLoan}
              onChange={set('newLoan')}
              min={0}
              max={10_00_000}
              step={50_000}
              format={(v) => (v === 0 ? 'None' : inrCompact(v))}
              hint={
                newEmi > 0
                  ? `${inr(newEmi)} EMI · ${LOAN_TENURE_MONTHS} months at ${LOAN_RATE}%`
                  : 'Adds an EMI to every forecast month'
              }
              accent={SERIES_HEX[3]}
            />
            <Slider
              label="One-time inventory buy"
              icon={<Package className="h-3.5 w-3.5" />}
              value={levers.inventorySpend}
              onChange={set('inventorySpend')}
              min={0}
              max={5_00_000}
              step={20_000}
              format={(v) => (v === 0 ? 'None' : inrCompact(v))}
              hint="Charged to September, the first forecast month"
              accent={SERIES_HEX[4]}
            />
            <Slider
              label="Festival demand uplift"
              icon={<CalendarHeart className="h-3.5 w-3.5" />}
              value={levers.festivalBoost}
              onChange={set('festivalBoost')}
              min={0}
              max={60}
              step={2}
              format={(v) => `+${v}%`}
              hint="Weighted to October and November"
              accent={SERIES_HEX[2]}
            />
          </CardBody>
        </Card>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <ResultTile
              label="Closing cash — Jan 27"
              value={inr(last.scenario)}
              delta={deltaPct}
              sub={`${delta >= 0 ? '+' : ''}${inrCompact(delta)} vs baseline`}
              accent={SERIES_HEX[0]}
            />
            <ResultTile
              label="Lowest point"
              value={inr(trough.scenario)}
              sub={`${trough.month} · ${trough.scenario < OPERATING_FLOOR ? 'below' : 'above'} the ₹2.40L floor`}
              accent={trough.scenario < OPERATING_FLOOR ? STATUS_HEX.critical : STATUS_HEX.good}
              warn={trough.scenario < OPERATING_FLOOR}
            />
            <ResultTile
              label="Monthly EMI load"
              value={inr(simulatorBaseline.emiOutflow + newEmi)}
              sub={
                newEmi > 0
                  ? `+${inr(newEmi)} from the new loan`
                  : 'Unchanged from today'
              }
              accent={SERIES_HEX[3]}
            />
            <ResultTile
              label="Projected health score"
              value={`${projectedHealth}`}
              delta={healthDelta === 0 ? undefined : (healthDelta / simulatorBaseline.healthScore) * 100}
              sub={`${healthDelta >= 0 ? '+' : ''}${healthDelta} points vs today`}
              accent={SERIES_HEX[5]}
            />
          </div>

          <ChartFrame
            title="Scenario against baseline"
            subtitle="Closing cash position each month. The baseline is the unmodified model forecast."
            labelKey="month"
            labelHeader="Month"
            rows={projection}
            series={[
              { key: 'scenario', label: 'Your scenario', color: SERIES_HEX[0], format: inr },
              { key: 'baseline', label: 'Baseline forecast', color: '#8C8CA6', format: inr },
            ]}
            footnote="The dashed line is the ₹2.40L operating floor. Any month below it needs a mitigation before the scenario is viable."
          >
            <TrendChart
              data={projection}
              labelKey="month"
              height={300}
              area={false}
              series={[
                { key: 'scenario', label: 'Your scenario', color: SERIES_HEX[0], format: inr },
                { key: 'baseline', label: 'Baseline forecast', color: '#8C8CA6', format: inr },
              ]}
              refLines={[{ y: OPERATING_FLOOR, label: 'Operating floor', color: '#D03B3B' }]}
            />
          </ChartFrame>

          <Card>
            <CardHeader
              title="Reading the scenario"
              subtitle="What this combination of assumptions actually means"
            />
            <CardBody className="pt-0">
              <div
                className={cn(
                  'rounded-2xl border p-4',
                  trough.scenario < OPERATING_FLOOR
                    ? 'border-[#F7CFCF] bg-[#FDECEC]/60'
                    : delta > 0
                      ? 'border-grow-200 bg-grow-50/60'
                      : 'border-line bg-canvas/60',
                )}
              >
                <p className="text-[13.5px] font-semibold text-ink">{verdict(levers, trough.scenario, delta)}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted text-pretty">
                  {explain(levers, newEmi, trough, delta)}
                </p>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <MetricBlock
                  label="Average monthly net"
                  value={inr(Math.round(monthlyNetAvg))}
                  sub={`Baseline ${inr(Math.round(FORECAST_MONTHS.reduce((a, m) => a + m.predicted, 0) / FORECAST_MONTHS.length))}`}
                />
                <MetricBlock
                  label="Cash runway"
                  value={runway === Infinity ? 'Cash positive' : `${runway.toFixed(1)} months`}
                  sub={runway === Infinity ? 'Generating cash every month' : 'At the current burn rate'}
                />
                <MetricBlock
                  label="Months below floor"
                  value={String(projection.filter((p) => p.scenario < OPERATING_FLOOR).length)}
                  sub={`of ${projection.length} forecast months`}
                />
              </div>

              <div className="mt-5">
                <SectionLabel>Month-by-month</SectionLabel>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[520px] border-collapse text-left">
                    <caption className="sr-only">Scenario versus baseline by month</caption>
                    <thead>
                      <tr className="border-b border-line">
                        {['Month', 'Net flow', 'Scenario cash', 'Baseline cash', 'Difference'].map((h, i) => (
                          <th
                            key={h}
                            className={cn(
                              'px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.055em] text-ink-soft',
                              i > 0 && 'text-right',
                            )}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {projection.map((p) => {
                        const diff = p.scenario - p.baseline
                        return (
                          <tr key={p.month} className="border-b border-line-soft last:border-0">
                            <td className="px-3 py-2.5 text-[13px] font-medium text-ink">{p.month}</td>
                            <td className="px-3 py-2.5 text-right text-[13px] text-ink-muted num">{inr(p.net)}</td>
                            <td
                              className="px-3 py-2.5 text-right text-[13px] font-semibold num"
                              style={{ color: p.scenario < OPERATING_FLOOR ? '#D03B3B' : '#0B0B14' }}
                            >
                              {inr(p.scenario)}
                            </td>
                            <td className="px-3 py-2.5 text-right text-[13px] text-ink-soft num">
                              {inr(p.baseline)}
                            </td>
                            <td
                              className="px-3 py-2.5 text-right text-[13px] font-semibold num"
                              style={{ color: diff >= 0 ? 'var(--success-text)' : '#D03B3B' }}
                            >
                              {diff >= 0 ? '+' : ''}
                              {inrCompact(diff)}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Slider({
  label,
  icon,
  value,
  onChange,
  min,
  max,
  step,
  format,
  hint,
  accent,
}: {
  label: string
  icon: React.ReactNode
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  step: number
  format: (v: number) => string
  hint?: string
  accent: string
}) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink">
          <span style={{ color: accent }}>{icon}</span>
          {label}
        </label>
        <span className="rounded-lg bg-canvas px-2 py-0.5 text-[12.5px] font-bold text-ink num">
          {format(value)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-[0_1px_4px_rgba(16,16,40,0.3)] [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white"
        style={{
          background: `linear-gradient(to right, ${accent} ${pct}%, #E7E7F2 ${pct}%)`,
          accentColor: accent,
        }}
      />
      <style>{`input[type=range]::-webkit-slider-thumb{background:${accent}}input[type=range]::-moz-range-thumb{background:${accent}}`}</style>
      {hint ? <p className="mt-2 text-[11.5px] text-ink-soft">{hint}</p> : null}
    </div>
  )
}

function ResultTile({
  label,
  value,
  delta,
  sub,
  accent,
  warn,
}: {
  label: string
  value: string
  delta?: number
  sub: string
  accent: string
  warn?: boolean
}) {
  return (
    <motion.div
      layout
      className="relative overflow-hidden rounded-3xl border border-white/70 bg-white/85 p-5 shadow-card backdrop-blur-xl"
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-[3px]" style={{ background: accent }} />
      <p className="text-[12.5px] font-medium text-ink-muted">{label}</p>
      <motion.p
        key={value}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mt-2 text-[24px] font-bold leading-none tracking-[-0.03em] text-ink"
      >
        {value}
      </motion.p>
      <div className="mt-3 flex items-center gap-2">
        {delta !== undefined ? <Delta value={delta} /> : null}
        {warn ? <TrendingDown className="h-3.5 w-3.5 text-status-critical" aria-hidden /> : null}
      </div>
      <p className="mt-1 text-[11.5px] text-ink-soft text-pretty">{sub}</p>
    </motion.div>
  )
}

function MetricBlock({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-line bg-canvas/60 p-4">
      <p className="text-[11.5px] text-ink-soft">{label}</p>
      <p className="mt-1.5 text-[18px] font-bold tracking-[-0.025em] text-ink num">{value}</p>
      <p className="mt-0.5 text-[11.5px] text-ink-soft text-pretty">{sub}</p>
    </div>
  )
}

function verdict(levers: Levers, trough: number, delta: number) {
  if (JSON.stringify(levers) === JSON.stringify(DEFAULTS)) {
    return 'This is the baseline forecast — move a lever to model a decision.'
  }
  if (trough < OPERATING_FLOOR) {
    return 'This scenario breaches your operating floor.'
  }
  if (delta > 100_000) return 'Strongly cash-positive against the baseline.'
  if (delta > 0) return 'Modestly better than the baseline.'
  return 'This scenario leaves you worse off than doing nothing.'
}

function explain(
  levers: Levers,
  newEmi: number,
  trough: { month: string; scenario: number },
  delta: number,
) {
  const parts: string[] = []

  if (JSON.stringify(levers) === JSON.stringify(DEFAULTS)) {
    return 'Closing cash reaches ₹7.93L by January on the unmodified model. September remains the constraint at ₹1.98L, below the ₹2.40L operating floor.'
  }

  if (levers.salesChange !== 0) {
    parts.push(
      `A ${Math.abs(levers.salesChange)}% ${levers.salesChange > 0 ? 'rise' : 'fall'} in sales moves monthly revenue by ${inrCompact(Math.abs(simulatorBaseline.monthlyRevenue * (levers.salesChange / 100)))}`,
    )
  }
  if (levers.expenseChange !== 0) {
    parts.push(
      `operating costs ${levers.expenseChange > 0 ? 'rise' : 'fall'} ${Math.abs(levers.expenseChange)}%`,
    )
  }
  if (newEmi > 0) {
    parts.push(`the new loan adds ${inr(newEmi)} of committed EMI every month`)
  }
  if (levers.inventorySpend > 0) {
    parts.push(`a ${inrCompact(levers.inventorySpend)} inventory buy lands entirely in September`)
  }
  if (levers.festivalBoost > 0) {
    parts.push(`festival uplift of ${levers.festivalBoost}% concentrates in October and November`)
  }

  const sentence = parts.length ? `${parts.join(', ')}.` : ''
  const floorNote =
    trough.scenario < OPERATING_FLOOR
      ? ` The trough falls to ${inr(trough.scenario)} in ${trough.month}, ${inrCompact(OPERATING_FLOOR - trough.scenario)} below the floor — clear that before committing.`
      : ` The trough holds at ${inr(trough.scenario)} in ${trough.month}, above the ₹2.40L floor.`
  const closingNote = ` Closing cash ends ${delta >= 0 ? 'up' : 'down'} ${inrCompact(Math.abs(delta))} against the baseline.`

  return sentence + floorNote + closingNote
}
