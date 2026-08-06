import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Award, Gauge as GaugeIcon, Info, TrendingUp, Users } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, Delta, SeverityBadge } from '../../components/ui/Badge'
import { ButtonLink } from '../../components/ui/Button'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { RadialBreakdown, ScoreGauge, TrendChart } from '../../components/charts/Charts'
import { healthScore } from '../../data/business'
import { SERIES_HEX } from '../../lib/viz'
import { cn } from '../../lib/utils'

const PILLAR_COLOR: Record<string, string> = {
  cash: SERIES_HEX[0],
  inventory: SERIES_HEX[1],
  loans: SERIES_HEX[3],
  growth: SERIES_HEX[5],
  credit: SERIES_HEX[2],
}

function bandFor(score: number) {
  if (score >= 80) return { label: 'Strong', tone: 'good' as const, color: '#0CA30C' }
  if (score >= 65) return { label: 'Stable', tone: 'brand' as const, color: '#6C3EF4' }
  if (score >= 50) return { label: 'Watch', tone: 'warning' as const, color: '#FAB219' }
  return { label: 'At risk', tone: 'critical' as const, color: '#D03B3B' }
}

export default function Health() {
  const [openPillar, setOpenPillar] = useState<string>(healthScore.pillars[0]!.key)

  const radialData = healthScore.pillars.map((p) => ({
    name: p.name,
    value: p.score,
    color: PILLAR_COLOR[p.key]!,
  }))

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <Badge tone="brand" icon={<GaugeIcon className="h-3 w-3" />}>
            Recalculated daily at 6:00 AM
          </Badge>
        }
        title="Business Health Score"
        subtitle="Five weighted pillars roll into a single number, benchmarked against comparable regional businesses. Each pillar shows what moved it and what would move it back."
        actions={
          <ButtonLink to="/app/recommendations" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
            See what improves it
          </ButtonLink>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardBody className="pt-6">
            <ScoreGauge
              score={healthScore.overall}
              size={230}
              band={healthScore.band}
              label={`${healthScore.overall - healthScore.lastMonth > 0 ? '+' : ''}${healthScore.overall - healthScore.lastMonth} points this month`}
            />

            <div className="mt-6 space-y-3.5 border-t border-line-soft pt-5">
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 text-[12.5px] text-ink-muted">
                  <Users className="h-3.5 w-3.5 text-ink-soft" aria-hidden />
                  Peer percentile
                </span>
                <span className="text-[14px] font-semibold text-ink num">
                  {healthScore.percentileVsPeers}th
                </span>
              </div>
              <p className="text-[11.5px] leading-relaxed text-ink-soft text-pretty">
                Benchmarked against {healthScore.peerLabel}.
              </p>

              <div className="rounded-2xl border border-brand-100 bg-brand-50/50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-brand-700">
                  Biggest lever right now
                </p>
                <p className="mt-1.5 text-[13px] font-semibold text-ink">Credit discipline (58)</p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-muted text-pretty">
                  Clearing ₹1.18L of overdue receivables lifts this pillar to roughly 74 and the
                  overall score to 76.
                </p>
                <ButtonLink to="/app/credit" size="sm" className="mt-3">
                  Open credit book
                </ButtonLink>
              </div>
            </div>
          </CardBody>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader
              title="Pillar breakdown"
              subtitle="Weighted contribution to the overall score"
              icon={<Award className="h-4 w-4" />}
            />
            <CardBody className="pt-0">
              <ul className="space-y-2">
                {healthScore.pillars.map((p, i) => {
                  const band = bandFor(p.score)
                  const open = openPillar === p.key
                  return (
                    <motion.li
                      key={p.key}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06, duration: 0.4 }}
                    >
                      <button
                        onClick={() => setOpenPillar(open ? '' : p.key)}
                        aria-expanded={open}
                        className={cn(
                          'w-full rounded-2xl border px-4 py-3.5 text-left transition-colors duration-200',
                          open ? 'border-brand-200 bg-brand-50/40' : 'border-line bg-white hover:border-brand-200',
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ background: PILLAR_COLOR[p.key] }}
                            aria-hidden
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2">
                              <span className="text-[13.5px] font-semibold text-ink">{p.name}</span>
                              <span className="text-[11px] text-ink-soft num">{p.weight}% weight</span>
                            </span>
                          </span>
                          <SeverityBadge
                            severity={band.tone === 'good' ? 'good' : band.tone === 'brand' ? 'info' : band.tone}
                            label={band.label}
                          />
                          <Delta value={p.delta} suffix=" pts" className="hidden sm:inline-flex" />
                          <span className="w-8 shrink-0 text-right text-[16px] font-bold text-ink num">
                            {p.score}
                          </span>
                        </div>

                        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-line">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ background: band.color }}
                            initial={{ width: 0 }}
                            animate={{ width: `${p.score}%` }}
                            transition={{ duration: 0.9, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </div>

                        <motion.div
                          initial={false}
                          animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pt-3.5">
                            <p className="text-[12.5px] leading-relaxed text-ink-muted text-pretty">
                              {p.note}
                            </p>
                            <div className="mt-3">
                              <SectionLabel>Levers</SectionLabel>
                              <ul className="mt-2 space-y-1.5">
                                {p.levers.map((l) => (
                                  <li key={l} className="flex items-start gap-2 text-[12.5px] text-ink-muted">
                                    <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-brand-500" aria-hidden />
                                    <span className="text-pretty">{l}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </motion.div>
                      </button>
                    </motion.li>
                  )
                })}
              </ul>
            </CardBody>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartFrame
          className="lg:col-span-2"
          title="Score history"
          subtitle="Seven months of movement. The June dip was a supplier price shock that recovered in July."
          labelKey="month"
          labelHeader="Month"
          rows={healthScore.history}
          series={[{ key: 'score', label: 'Health score', color: SERIES_HEX[0], format: (n) => `${n}/100` }]}
        >
          <TrendChart
            data={healthScore.history}
            labelKey="month"
            height={250}
            yFormat={(n) => String(n)}
            series={[{ key: 'score', label: 'Health score', color: SERIES_HEX[0], format: (n) => `${n}/100` }]}
            refLines={[{ y: 80, label: 'Strong threshold', color: '#0CA30C' }]}
          />
        </ChartFrame>

        <Card>
          <CardHeader title="Pillar comparison" subtitle="All five on one scale" />
          <CardBody className="pt-0">
            <RadialBreakdown data={radialData} height={230} />
            <ul className="mt-4 space-y-2">
              {radialData.map((d) => (
                <li key={d.name} className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.color }} aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-muted">{d.name}</span>
                  <span className="shrink-0 text-[12.5px] font-semibold text-ink num">{d.value}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="How the score is calculated"
          subtitle="Weighted, transparent and reproducible"
          icon={<Info className="h-4 w-4" />}
        />
        <CardBody className="pt-0">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {healthScore.pillars.map((p) => (
              <div key={p.key} className="rounded-2xl border border-line bg-canvas/60 p-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: PILLAR_COLOR[p.key] }} aria-hidden />
                  <p className="text-[12.5px] font-semibold text-ink">{p.name}</p>
                </div>
                <p className="mt-2.5 text-[22px] font-bold tracking-[-0.03em] text-ink num">
                  {Math.round((p.score * p.weight) / 100)}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-soft num">
                  {p.score} × {p.weight}% weight
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-100 bg-brand-50/50 p-4">
            <div className="flex items-center gap-2.5">
              <TrendingUp className="h-4 w-4 text-brand-600" aria-hidden />
              <p className="text-[13px] text-ink-muted">
                Weighted contributions sum to the overall score
              </p>
            </div>
            <p className="text-[20px] font-bold tracking-[-0.025em] text-brand-700 num">
              {healthScore.overall} / 100
            </p>
          </div>

          <p className="mt-4 text-[12.5px] leading-relaxed text-ink-soft text-pretty">
            Each pillar is scored 0–100 from its own metric set — cash flow from net movement and
            runway, inventory from turnover and stock-out frequency, debt from EMI coverage and
            ratio, growth from year-over-year revenue and repeat share, credit from ageing and
            concentration. Weights reflect how strongly each pillar predicted distress across the
            pilot cohort.
          </p>
        </CardBody>
      </Card>
    </div>
  )
}
