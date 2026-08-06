import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Clock, Sparkles, ThumbsDown, TrendingUp, X } from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { ModelExplanation } from '../../components/ui/ModelExplanation'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { Tabs } from '../../components/ui/Tabs'
import { useToast } from '../../components/ui/useToast'
import { recommendations } from '../../data/forecast'
import type { Recommendation } from '../../data/types'
import { SERIES_HEX, STATUS_HEX } from '../../lib/viz'
import { cn, inr, inrCompact } from '../../lib/utils'

type Status = 'new' | 'accepted' | 'dismissed'

const CATEGORY_TONE: Record<Recommendation['category'], string> = {
  'Cash Flow': SERIES_HEX[0],
  Inventory: SERIES_HEX[1],
  Pricing: SERIES_HEX[2],
  Credit: SERIES_HEX[3],
  Growth: SERIES_HEX[5],
  Cost: SERIES_HEX[4],
}

const EFFORT_TONE = { Low: 'good', Medium: 'warning', High: 'critical' } as const

export default function Recommendations() {
  const { push } = useToast()
  const [statuses, setStatuses] = useState<Record<string, Status>>(
    Object.fromEntries(recommendations.map((r) => [r.id, r.status])) as Record<string, Status>,
  )
  const [tab, setTab] = useState<Status>('new')
  const [expanded, setExpanded] = useState<string | null>(recommendations[0]!.id)

  const byStatus = useMemo(
    () => ({
      new: recommendations.filter((r) => statuses[r.id] === 'new'),
      accepted: recommendations.filter((r) => statuses[r.id] === 'accepted'),
      dismissed: recommendations.filter((r) => statuses[r.id] === 'dismissed'),
    }),
    [statuses],
  )

  const visible = byStatus[tab]
  const openImpact = byStatus.new.reduce((a, r) => a + r.impact, 0)
  const acceptedImpact = byStatus.accepted.reduce((a, r) => a + r.impact, 0)

  const setStatus = (r: Recommendation, status: Status) => {
    setStatuses((s) => ({ ...s, [r.id]: status }))
    push({
      tone: status === 'accepted' ? 'success' : 'info',
      title: status === 'accepted' ? 'Recommendation accepted' : 'Recommendation dismissed',
      body:
        status === 'accepted'
          ? `${r.title} — steps added to your action list.`
          : 'The model reweights future suggestions from this signal.',
    })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <Badge tone="brand" icon={<Sparkles className="h-3 w-3" />}>
            {byStatus.new.length} open · refreshed this morning
          </Badge>
        }
        title="AI Recommendation Center"
        subtitle="Every recommendation carries a rupee impact, an effort estimate, a confidence figure and the drivers that produced it. Accept it and the steps land on your list; dismiss it and the model reweights."
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Open opportunity"
            value={openImpact}
            format={inr}
            accent={SERIES_HEX[0]}
            icon={<Sparkles className="h-4 w-4" />}
            footer={`Across ${byStatus.new.length} open recommendations`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Accepted this month"
            value={acceptedImpact}
            format={inr}
            accent={STATUS_HEX.good}
            icon={<Check className="h-4 w-4" />}
            footer={`${byStatus.accepted.length} in progress`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Average confidence"
            value={Math.round(recommendations.reduce((a, r) => a + r.confidence, 0) / recommendations.length)}
            format={(n) => `${Math.round(n)}%`}
            accent={SERIES_HEX[3]}
            footer="Across all live recommendations"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Quick wins available"
            value={byStatus.new.filter((r) => r.effort === 'Low').length}
            format={(n) => String(Math.round(n))}
            accent={SERIES_HEX[5]}
            icon={<Clock className="h-4 w-4" />}
            footer="Low effort, actionable today"
          />
        </MetricGridItem>
      </MetricGrid>

      <Card>
        <CardHeader
          title="Recommendations"
          subtitle="Ranked by rupee impact weighted by confidence and inverse effort"
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <div className="px-5 sm:px-6">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'new', label: 'Open', count: byStatus.new.length },
              { value: 'accepted', label: 'Accepted', count: byStatus.accepted.length },
              { value: 'dismissed', label: 'Dismissed', count: byStatus.dismissed.length },
            ]}
          />
        </div>
        <CardBody className="pt-4">
          {visible.length === 0 ? (
            <EmptyState
              icon={<Check className="h-6 w-6" />}
              title={tab === 'new' ? 'Nothing outstanding' : `No ${tab} recommendations`}
              description={
                tab === 'new'
                  ? 'You have acted on everything the model surfaced. New recommendations generate each morning after the forecast refresh.'
                  : 'Recommendations you act on or dismiss will collect here.'
              }
            />
          ) : (
            <ul className="space-y-3">
              {visible.map((r, i) => {
                const open = expanded === r.id
                const status = statuses[r.id]!
                return (
                  <motion.li
                    key={r.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.4 }}
                    className={cn(
                      'overflow-hidden rounded-2xl border bg-white transition-colors duration-200',
                      open ? 'border-brand-200 shadow-card' : 'border-line',
                    )}
                  >
                    <button
                      onClick={() => setExpanded(open ? null : r.id)}
                      aria-expanded={open}
                      className="w-full p-4 text-left sm:p-5"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                        <span
                          className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ background: CATEGORY_TONE[r.category] }}
                          aria-hidden
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="neutral">{r.category}</Badge>
                            <Badge tone={EFFORT_TONE[r.effort]}>{r.effort} effort</Badge>
                            <span className="text-[11.5px] text-ink-soft num">{r.confidence}% confidence</span>
                            {status === 'accepted' ? <Badge tone="good">Accepted</Badge> : null}
                            {status === 'dismissed' ? <Badge tone="neutral">Dismissed</Badge> : null}
                          </div>
                          <p className="mt-2 text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink text-pretty">
                            {r.title}
                          </p>
                          <p className={cn('mt-1.5 text-[13px] leading-relaxed text-ink-muted text-pretty', !open && 'line-clamp-2')}>
                            {r.summary}
                          </p>
                          <p className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-ink-soft">
                            <Clock className="h-3 w-3" aria-hidden />
                            {r.horizon}
                          </p>
                        </div>
                        <div className="shrink-0 text-left sm:text-right">
                          <p
                            className="text-[20px] font-bold tracking-[-0.025em] num"
                            style={{ color: 'var(--success-text)' }}
                          >
                            +{inrCompact(r.impact)}
                          </p>
                          <p className="text-[11px] text-ink-soft">modelled impact</p>
                        </div>
                      </div>
                    </button>

                    <motion.div
                      initial={false}
                      animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-line-soft p-4 sm:p-5">
                        <div className="grid gap-4 lg:grid-cols-2">
                          <div>
                            <SectionLabel>How to do it</SectionLabel>
                            <ol className="mt-3 space-y-2.5">
                              {r.steps.map((s, si) => (
                                <li key={s} className="flex gap-3">
                                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-brand-50 text-[10.5px] font-bold text-brand-700 num">
                                    {si + 1}
                                  </span>
                                  <span className="text-[13px] leading-relaxed text-ink-muted text-pretty">{s}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                          <ModelExplanation drivers={r.drivers} confidence={r.confidence} />
                        </div>

                        <div className="mt-5 flex flex-wrap gap-2.5 border-t border-line-soft pt-4">
                          {status !== 'accepted' ? (
                            <Button
                              size="sm"
                              variant="success"
                              icon={<Check className="h-3.5 w-3.5" />}
                              onClick={() => setStatus(r, 'accepted')}
                            >
                              Accept & add steps
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              icon={<X className="h-3.5 w-3.5" />}
                              onClick={() => setStatus(r, 'new')}
                            >
                              Move back to open
                            </Button>
                          )}
                          {status !== 'dismissed' ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              icon={<ThumbsDown className="h-3.5 w-3.5" />}
                              onClick={() => setStatus(r, 'dismissed')}
                            >
                              Not relevant
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    </motion.div>
                  </motion.li>
                )
              })}
            </ul>
          )}
        </CardBody>
      </Card>

      <div className="rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.07em] text-brand-700">
          <Sparkles className="h-3 w-3" aria-hidden /> Explainable by design
        </p>
        <p className="mt-2.5 max-w-3xl text-[13px] leading-relaxed text-ink-muted text-pretty">
          No recommendation appears without its drivers and their weights. If a driver looks wrong for
          your business, dismissing the recommendation feeds that back — the model down-weights that
          feature for you specifically rather than applying a generic rule.
        </p>
      </div>
    </div>
  )
}
