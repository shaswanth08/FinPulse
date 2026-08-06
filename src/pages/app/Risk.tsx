import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Filter,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, SeverityBadge } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { ModelExplanation } from '../../components/ui/ModelExplanation'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { Tabs } from '../../components/ui/Tabs'
import { useToast } from '../../components/ui/useToast'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { TrendChart } from '../../components/charts/Charts'
import { Drawer } from '../../components/ui/Modal'
import { risks, riskSummary } from '../../data/forecast'
import type { RiskItem, Severity } from '../../data/types'
import { SERIES_HEX, STATUS_HEX } from '../../lib/viz'
import { inr, inrCompact } from '../../lib/utils'

const CATEGORIES = ['All', 'Cash Flow', 'Credit', 'Inventory', 'Loan', 'Sales', 'Supplier'] as const
type Category = (typeof CATEGORIES)[number]

const SEVERITY_ORDER: Record<string, number> = { critical: 0, serious: 1, warning: 2, info: 3, good: 4 }

export default function Risk() {
  const { push } = useToast()
  const [category, setCategory] = useState<Category>('All')
  const [selected, setSelected] = useState<RiskItem | null>(null)
  const [resolved, setResolved] = useState<string[]>([])

  const filtered = useMemo(
    () =>
      risks
        .filter((r) => category === 'All' || r.category === category)
        .sort((a, b) => SEVERITY_ORDER[a.severity]! - SEVERITY_ORDER[b.severity]!),
    [category],
  )

  const openRisks = filtered.filter((r) => !resolved.includes(r.id))

  const acknowledge = (r: RiskItem) => {
    setResolved((prev) => [...prev, r.id])
    setSelected(null)
    push({
      tone: 'success',
      title: 'Risk acknowledged',
      body: `${r.title} moved to the resolved list. The engine keeps monitoring the underlying drivers.`,
    })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <Badge tone="critical" icon={<AlertTriangle className="h-3 w-3" />}>
            {riskSummary.criticalCount} critical · {riskSummary.seriousCount} serious
          </Badge>
        }
        title="Business Risk Engine"
        subtitle="Every exposure scored by probability and rupee impact, ranked by urgency and plotted against the date it lands. Each risk carries the drivers that produced it and the actions that clear it."
        actions={
          <ButtonLink to="/app/simulator" variant="outline" icon={<Target className="h-4 w-4" />}>
            Model a mitigation
          </ButtonLink>
        }
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Total exposure at risk"
            value={riskSummary.totalExposure}
            format={inr}
            accent={STATUS_HEX.critical}
            icon={<AlertTriangle className="h-4 w-4" />}
            footer={`Across ${risks.length} tracked exposures`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Composite risk score"
            value={riskSummary.score}
            format={(n) => `${Math.round(n)}/100`}
            delta={18.4}
            deltaPeriod="vs last month"
            deltaInvert
            accent={STATUS_HEX.warning}
            trend={riskSummary.trend.map((t) => t.score)}
            trendColor={STATUS_HEX.warning}
            footer={`${riskSummary.overall} — driven by the September cash pinch`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Average lead time"
            value={riskSummary.avgLeadTimeDays}
            format={(n) => `${Math.round(n)} days`}
            accent={SERIES_HEX[0]}
            icon={<Clock className="h-4 w-4" />}
            footer="How early the engine flags an exposure"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Resolved this month"
            value={riskSummary.resolvedThisMonth + resolved.length}
            format={(n) => String(Math.round(n))}
            accent={STATUS_HEX.good}
            icon={<ShieldCheck className="h-4 w-4" />}
            footer="Mitigations applied and verified"
          />
        </MetricGridItem>
      </MetricGrid>

      <Card>
        <CardHeader
          title="Risk timeline"
          subtitle="When each exposure lands, sized by rupee impact"
          icon={<Clock className="h-4 w-4" />}
          action={<span className="text-[11.5px] text-ink-soft">Next 90 days</span>}
        />
        <CardBody className="pt-0">
          <div className="relative pb-2 pt-6">
            <div className="absolute inset-x-0 top-[52px] h-px bg-line" aria-hidden />
            <div className="relative flex justify-between">
              {[0, 15, 30, 45, 60, 75, 90].map((d) => (
                <span key={d} className="flex flex-col items-center gap-2">
                  <span className="h-2 w-px bg-line" aria-hidden />
                  <span className="text-[10.5px] text-ink-faint num">{d === 0 ? 'Today' : `+${d}d`}</span>
                </span>
              ))}
            </div>

            <ul className="mt-6 space-y-2">
              {risks
                .slice()
                .sort((a, b) => a.daysOut - b.daysOut)
                .map((r, i) => {
                  const left = Math.min(94, (r.daysOut / 90) * 100)
                  const width = Math.max(6, (r.impact / riskSummary.totalExposure) * 100)
                  return (
                    <motion.li
                      key={r.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.07, duration: 0.4 }}
                      className="relative h-9"
                    >
                      <button
                        onClick={() => setSelected(r)}
                        className="absolute top-0 flex h-9 items-center gap-2 rounded-xl px-2.5 text-left transition-transform duration-200 hover:scale-[1.02]"
                        style={{
                          left: `${left}%`,
                          minWidth: `${width}%`,
                          maxWidth: `${100 - left}%`,
                          background:
                            r.severity === 'critical'
                              ? '#FDECEC'
                              : r.severity === 'serious'
                                ? '#FEEEE7'
                                : '#FFF6E2',
                          border: `1px solid ${
                            r.severity === 'critical' ? '#F7CFCF' : r.severity === 'serious' ? '#FBD9CB' : '#FBE7BC'
                          }`,
                        }}
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{
                            background:
                              r.severity === 'critical'
                                ? STATUS_HEX.critical
                                : r.severity === 'serious'
                                  ? STATUS_HEX.serious
                                  : STATUS_HEX.warning,
                          }}
                          aria-hidden
                        />
                        <span className="truncate text-[12px] font-semibold text-ink">
                          {r.category} · {inrCompact(r.impact)}
                        </span>
                      </button>
                    </motion.li>
                  )
                })}
            </ul>
          </div>
          <p className="mt-3 border-t border-line-soft pt-3 text-[11.5px] text-ink-soft">
            Bar position is days until impact; bar width is share of total exposure. Select any bar for
            the full detail.
          </p>
        </CardBody>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Risk register"
              subtitle="Ranked by severity, then probability × impact"
              icon={<Filter className="h-4 w-4" />}
            />
            <div className="px-5 sm:px-6">
              <Tabs
                value={category}
                onChange={setCategory}
                tabs={CATEGORIES.map((c) => ({
                  value: c,
                  label: c,
                  count: c === 'All' ? risks.length : risks.filter((r) => r.category === c).length,
                }))}
              />
            </div>
            <CardBody className="pt-4">
              <ul className="space-y-3">
                {openRisks.map((r, i) => (
                  <motion.li
                    key={r.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.4 }}
                  >
                    <button
                      onClick={() => setSelected(r)}
                      className="group flex w-full flex-col gap-3 rounded-2xl border border-line bg-white p-4 text-left transition-[border-color,box-shadow] duration-200 hover:border-brand-200 hover:shadow-card sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <SeverityBadge severity={r.severity as Severity} label={r.severity} />
                          <Badge tone="neutral">{r.category}</Badge>
                          <span className="text-[11.5px] text-ink-soft num">{r.window}</span>
                        </div>
                        <p className="mt-2 text-[14px] font-semibold leading-snug text-ink text-pretty">
                          {r.title}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-ink-soft">
                          <span className="num">{r.probability}% probability</span>
                          <span className="num">{r.confidence}% model confidence</span>
                          <span className="num">
                            {r.daysOut === 0 ? 'Active now' : `${r.daysOut} days out`}
                          </span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-4">
                        <div className="text-right">
                          <p className="text-[17px] font-bold tracking-[-0.02em] num" style={{ color: STATUS_HEX.critical }}>
                            {inrCompact(r.impact)}
                          </p>
                          <p className="text-[11px] text-ink-soft">exposure</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-ink-faint transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
                      </div>
                    </button>
                  </motion.li>
                ))}

                {resolved.length > 0 ? (
                  <li className="pt-2">
                    <SectionLabel>Acknowledged</SectionLabel>
                    <ul className="mt-2 space-y-2">
                      {risks
                        .filter((r) => resolved.includes(r.id))
                        .map((r) => (
                          <li
                            key={r.id}
                            className="flex items-center gap-3 rounded-2xl border border-grow-200 bg-grow-50/50 px-4 py-3"
                          >
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-grow-600" aria-hidden />
                            <span className="min-w-0 flex-1 truncate text-[13px] text-ink-muted">{r.title}</span>
                            <button
                              onClick={() => setResolved((p) => p.filter((x) => x !== r.id))}
                              className="shrink-0 text-[12px] font-semibold text-brand-600 hover:text-brand-700"
                            >
                              Undo
                            </button>
                          </li>
                        ))}
                    </ul>
                  </li>
                ) : null}
              </ul>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-4">
          <ChartFrame
            title="Composite risk trend"
            subtitle="Higher is worse. The August rise is the September cash pinch entering the horizon."
            labelKey="month"
            labelHeader="Month"
            rows={riskSummary.trend}
            series={[{ key: 'score', label: 'Risk score', color: STATUS_HEX.critical, format: (n) => `${n}/100` }]}
          >
            <TrendChart
              data={riskSummary.trend}
              labelKey="month"
              height={190}
              yFormat={(n) => String(n)}
              series={[{ key: 'score', label: 'Risk score', color: STATUS_HEX.critical, format: (n) => `${n}/100` }]}
            />
          </ChartFrame>

          <Card>
            <CardHeader title="Exposure by category" />
            <CardBody className="space-y-3 pt-0">
              {(['Cash Flow', 'Credit', 'Inventory', 'Loan', 'Sales', 'Supplier'] as const).map((c) => {
                const total = risks.filter((r) => r.category === c).reduce((a, r) => a + r.impact, 0)
                const pct = (total / riskSummary.totalExposure) * 100
                return (
                  <div key={c}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[12.5px] text-ink-muted">{c}</span>
                      <span className="text-[12.5px] font-semibold text-ink num">{inrCompact(total)}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                      <motion.div
                        className="h-full rounded-full bg-brand-600"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                  </div>
                )
              })}
            </CardBody>
          </Card>

          <div className="rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.07em] text-brand-700">
              <Sparkles className="h-3 w-3" aria-hidden /> How detection works
            </p>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink-muted text-pretty">
              The engine re-scores every exposure each morning against the fresh forecast. A risk
              fires when projected cash breaches your operating floor, when concentration crosses a
              threshold, or when a leading indicator — payment cycle drift, supplier reliability,
              stock cover — moves outside its historical band.
            </p>
          </div>
        </div>
      </div>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.category} risk` : ''}
        width="max-w-lg"
      >
        {selected ? (
          <div className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={selected.severity as Severity} label={selected.severity} />
              <Badge tone="neutral">{selected.window}</Badge>
            </div>
            <h3 className="mt-3 text-[18px] font-bold leading-snug tracking-[-0.02em] text-ink text-pretty">
              {selected.title}
            </h3>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                { label: 'Probability', value: `${selected.probability}%`, tone: '#D03B3B' },
                { label: 'Impact', value: inrCompact(selected.impact), tone: '#0B0B14' },
                { label: 'Confidence', value: `${selected.confidence}%`, tone: '#6C3EF4' },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-line bg-canvas/60 p-3.5">
                  <p className="text-[11px] text-ink-soft">{s.label}</p>
                  <p className="mt-1 text-[17px] font-bold tracking-[-0.02em] num" style={{ color: s.tone }}>
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-5 text-[13.5px] leading-relaxed text-ink-muted text-pretty">
              {selected.detail}
            </p>

            <div className="mt-5">
              <ModelExplanation drivers={selected.drivers} confidence={selected.confidence} />
            </div>

            <div className="mt-5">
              <SectionLabel>Recommended actions</SectionLabel>
              <ol className="mt-3 space-y-2.5">
                {selected.actions.map((a, i) => (
                  <li key={a} className="flex gap-3 rounded-2xl border border-line bg-white p-3.5">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-brand-50 text-[10.5px] font-bold text-brand-700 num">
                      {i + 1}
                    </span>
                    <span className="text-[13px] leading-relaxed text-ink-muted text-pretty">{a}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-line pt-5">
              <Button onClick={() => acknowledge(selected)} icon={<CheckCircle2 className="h-4 w-4" />}>
                Acknowledge & track
              </Button>
              <ButtonLink to="/app/simulator" variant="outline">
                Model in simulator
              </ButtonLink>
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  )
}
