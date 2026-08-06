import { useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarHeart, Check, PartyPopper, Sparkles, TrendingUp } from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { BarSeriesChart } from '../../components/charts/Charts'
import { festivalHistory, festivals } from '../../data/intelligence'
import { SERIES_HEX } from '../../lib/viz'
import { cn, inr, inrCompact, longDate } from '../../lib/utils'

const TIER_TONE = {
  Regional: 'neutral',
  Major: 'brand',
  Peak: 'good',
} as const

export default function Festival() {
  const { push } = useToast()
  const [selectedId, setSelectedId] = useState(festivals[0]!.id)
  const [approved, setApproved] = useState<string[]>([])
  const selected = festivals.find((f) => f.id === selectedId)!

  const totalOpportunity = festivals.reduce((a, f) => a + f.expectedRevenue, 0)
  const accuracy =
    100 -
    (festivalHistory.reduce((a, h) => a + Math.abs(h.actual - h.predicted) / h.actual, 0) /
      festivalHistory.length) *
      100

  const stockChart = selected.stockPlan.map((s) => ({
    product: s.product.length > 16 ? `${s.product.slice(0, 15)}…` : s.product,
    current: s.current,
    recommended: s.recommended,
  }))

  const orderValue = selected.stockPlan.reduce((a, s) => a + (s.recommended - s.current) * 200, 0)

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <Badge tone="brand" icon={<PartyPopper className="h-3 w-3" />}>
            6 events in the next 160 days
          </Badge>
        }
        title="Festival Intelligence"
        subtitle="The regional festival calendar weighted by what actually sold last year. Each event produces a revenue projection and a stock plan, timed to your suppliers' lead times."
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Festival revenue opportunity"
            value={totalOpportunity}
            format={inr}
            accent={SERIES_HEX[0]}
            icon={<TrendingUp className="h-4 w-4" />}
            footer="Across all 6 upcoming events"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Next event"
            value={festivals[0]!.daysAway}
            format={(n) => `${Math.round(n)} days`}
            accent={SERIES_HEX[2]}
            icon={<CalendarHeart className="h-4 w-4" />}
            footer={`${festivals[0]!.name} · prep starts in ${festivals[0]!.daysAway - festivals[0]!.prepDays} days`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Biggest event"
            value={4_84_000}
            format={inr}
            accent={SERIES_HEX[5]}
            footer="Deepavali · 8 November · +96% uplift"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Last year's forecast accuracy"
            value={accuracy}
            format={(n) => `${n.toFixed(1)}%`}
            accent={SERIES_HEX[3]}
            footer="Predicted vs actual across 6 events"
          />
        </MetricGridItem>
      </MetricGrid>

      <Card>
        <CardHeader
          title="Festival calendar"
          subtitle="Select an event to see its stock plan and revenue projection"
          icon={<CalendarHeart className="h-4 w-4" />}
        />
        <CardBody className="pt-0">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {festivals.map((f, i) => {
              const active = f.id === selectedId
              return (
                <motion.button
                  key={f.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.4 }}
                  onClick={() => setSelectedId(f.id)}
                  className={cn(
                    'flex flex-col rounded-2xl border p-4 text-left transition-colors duration-200',
                    active
                      ? 'border-brand-300 bg-brand-50 ring-4 ring-brand-500/10'
                      : 'border-line bg-white hover:border-brand-200',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={TIER_TONE[f.tier]}>{f.tier}</Badge>
                    <span className="text-[11px] font-semibold text-ink-soft num">{f.daysAway}d</span>
                  </div>
                  <p className="mt-2.5 text-[13.5px] font-semibold leading-snug text-ink">{f.name}</p>
                  <p className="mt-0.5 text-[11.5px] text-ink-soft">{f.tamil}</p>
                  <p className="mt-2 text-[11.5px] text-ink-muted num">{longDate(f.date)}</p>
                  <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-line-soft pt-2.5">
                    <span className="text-[16px] font-bold tracking-[-0.02em] num" style={{ color: 'var(--success-text)' }}>
                      +{f.expectedUplift}%
                    </span>
                    <span className="text-[11.5px] font-medium text-ink-soft num">
                      {inrCompact(f.expectedRevenue)}
                    </span>
                  </div>
                  {approved.includes(f.id) ? (
                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold" style={{ color: 'var(--success-text)' }}>
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden /> Plan approved
                    </span>
                  ) : null}
                </motion.button>
              )
            })}
          </div>
        </CardBody>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title={`${selected.name} — stock plan`}
            subtitle={`${longDate(selected.date)} · prep window ${selected.prepDays} days · ${selected.confidence}% model confidence`}
            action={
              approved.includes(selected.id) ? (
                <Badge tone="good" icon={<Check className="h-3 w-3" />}>
                  Approved
                </Badge>
              ) : (
                <Button
                  size="sm"
                  onClick={() => {
                    setApproved((a) => [...a, selected.id])
                    push({
                      tone: 'success',
                      title: `${selected.name} plan approved`,
                      body: `Stock targets set. Restocking will phase the buy across the ${selected.prepDays}-day prep window.`,
                    })
                  }}
                >
                  Approve plan
                </Button>
              )
            }
          />
          <CardBody className="pt-0">
            <p className="text-[13.5px] leading-relaxed text-ink-muted text-pretty">{selected.note}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {selected.categories.map((c) => (
                <Badge key={c} tone="neutral">
                  {c}
                </Badge>
              ))}
            </div>

            <div className="mt-5">
              <SectionLabel>Recommended stock levels</SectionLabel>
              <ul className="mt-3 space-y-2.5">
                {selected.stockPlan.map((s, i) => (
                  <motion.li
                    key={s.product}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06, duration: 0.4 }}
                    className="rounded-2xl border border-line bg-white p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-[13.5px] font-semibold text-ink">{s.product}</p>
                      <span
                        className="rounded-full px-2.5 py-1 text-[11.5px] font-bold num"
                        style={{ background: '#E9FAEF', color: '#0b6b2c' }}
                      >
                        +{s.uplift}%
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <span className="w-16 shrink-0 text-[11.5px] text-ink-soft">Current</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                        <motion.div
                          className="h-full rounded-full bg-[#8C8CA6]"
                          initial={{ width: 0 }}
                          animate={{ width: `${(s.current / s.recommended) * 100}%` }}
                          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                      <span className="w-12 shrink-0 text-right text-[12px] font-semibold text-ink num">
                        {s.current}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <span className="w-16 shrink-0 text-[11.5px] text-ink-soft">Target</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-100">
                        <motion.div
                          className="h-full rounded-full bg-brand-600"
                          initial={{ width: 0 }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                      <span className="w-12 shrink-0 text-right text-[12px] font-bold text-brand-700 num">
                        {s.recommended}
                      </span>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </div>
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="bg-gradient-to-br from-brand-600 to-teal-700 p-5 text-white">
              <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-white/70">
                Projected for {selected.name}
              </p>
              <p className="mt-3 text-[32px] font-bold leading-none tracking-[-0.035em]">
                {inrCompact(selected.expectedRevenue)}
              </p>
              <p className="mt-1.5 text-[12.5px] text-white/70">
                +{selected.expectedUplift}% against a normal trading period
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-white/20 pt-4">
                <div>
                  <p className="text-[17px] font-bold num">{selected.confidence}%</p>
                  <p className="text-[11px] text-white/60">confidence</p>
                </div>
                <div>
                  <p className="text-[17px] font-bold num">{selected.prepDays}d</p>
                  <p className="text-[11px] text-white/60">prep window</p>
                </div>
              </div>
            </div>
            <CardBody className="pt-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[13px] text-ink-muted">Estimated stock-up cost</span>
                <span className="text-[15px] font-bold text-ink num">{inr(orderValue)}</span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-ink-soft text-pretty">
                Phase this across the prep window rather than in one buy — a single settlement inside
                the September pinch is what triggers the cash-flow risk.
              </p>
            </CardBody>
          </Card>

          <ChartFrame
            title="Current vs recommended"
            subtitle="Units on hand against the festival target"
            labelKey="product"
            labelHeader="Product"
            rows={stockChart}
            series={[
              { key: 'current', label: 'Current', color: '#8C8CA6', format: (n) => `${n} units` },
              { key: 'recommended', label: 'Recommended', color: SERIES_HEX[0], format: (n) => `${n} units` },
            ]}
          >
            <BarSeriesChart
              data={stockChart}
              labelKey="product"
              height={230}
              horizontal
              yFormat={(n) => String(n)}
              series={[
                { key: 'current', label: 'Current', color: '#8C8CA6', format: (n) => `${n} units` },
                { key: 'recommended', label: 'Recommended', color: SERIES_HEX[0], format: (n) => `${n} units` },
              ]}
            />
          </ChartFrame>
        </div>
      </div>

      <ChartFrame
        title="Last year: predicted against actual"
        subtitle="The model's festival forecasts versus what the till recorded — this is what calibrates the current projections."
        labelKey="name"
        labelHeader="Festival"
        rows={festivalHistory}
        series={[
          { key: 'predicted', label: 'Predicted', color: SERIES_HEX[0], format: inr },
          { key: 'actual', label: 'Actual', color: SERIES_HEX[5], format: inr },
        ]}
        footnote={`Mean absolute error ${(100 - accuracy).toFixed(1)}%. The model under-predicted every peak event, so current projections carry an upward calibration.`}
      >
        <BarSeriesChart
          data={festivalHistory}
          labelKey="name"
          height={290}
          series={[
            { key: 'predicted', label: 'Predicted', color: SERIES_HEX[0], format: inr },
            { key: 'actual', label: 'Actual', color: SERIES_HEX[5], format: inr },
          ]}
        />
      </ChartFrame>

      <div className="rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.07em] text-brand-700">
          <Sparkles className="h-3 w-3" aria-hidden /> About this calendar
        </p>
        <p className="mt-2.5 max-w-3xl text-[12.5px] leading-relaxed text-ink-muted text-pretty">
          Dates are sourced per region and community, so the calendar reflects the events your
          customers actually observe rather than a national list. Adjust any date in Settings if your
          area follows a different almanac.
        </p>
      </div>
    </div>
  )
}
