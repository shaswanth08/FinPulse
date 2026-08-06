import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Package, RefreshCw, Send, Sparkles, Truck } from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, SeverityBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { ModelExplanation } from '../../components/ui/ModelExplanation'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { BarSeriesChart, Meter } from '../../components/charts/Charts'
import { SegmentedControl } from '../../components/ui/FormControls'
import { Modal } from '../../components/ui/Modal'
import { restockPlan, restockSummary } from '../../data/intelligence'
import { suppliers } from '../../data/catalog'
import { SERIES_HEX, STATUS_HEX } from '../../lib/viz'
import { cn, inr, inrCompact } from '../../lib/utils'

type Priority = 'all' | 'critical' | 'high' | 'medium'

const PRIORITY_META = {
  critical: { tone: 'critical' as const, label: 'Critical', color: STATUS_HEX.critical },
  high: { tone: 'serious' as const, label: 'High', color: STATUS_HEX.serious },
  medium: { tone: 'warning' as const, label: 'Medium', color: STATUS_HEX.warning },
}

export default function Restocking() {
  const { push } = useToast()
  const [priority, setPriority] = useState<Priority>('all')
  const [selected, setSelected] = useState<string[]>(
    restockPlan.filter((r) => r.priority === 'critical').map((r) => r.id),
  )
  const [expanded, setExpanded] = useState<string | null>(restockPlan[0]!.id)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [regenerating, setRegenerating] = useState(false)

  const visible = useMemo(
    () => restockPlan.filter((r) => priority === 'all' || r.priority === priority),
    [priority],
  )

  const chosen = restockPlan.filter((r) => selected.includes(r.id))
  const chosenValue = chosen.reduce((a, r) => a + r.orderValue, 0)
  const chosenProfit = chosen.reduce((a, r) => a + r.expectedProfit, 0)

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  const bySupplier = useMemo(() => {
    const map = new Map<string, { name: string; value: number; lines: number; leadDays: number }>()
    for (const r of chosen) {
      const entry = map.get(r.supplierId) ?? { name: r.supplier, value: 0, lines: 0, leadDays: r.leadDays }
      entry.value += r.orderValue
      entry.lines += 1
      map.set(r.supplierId, entry)
    }
    return [...map.entries()].map(([id, v]) => ({ id, ...v }))
  }, [chosen])

  const coverChart = restockPlan.map((r) => ({
    product: r.product.length > 18 ? `${r.product.slice(0, 17)}…` : r.product,
    cover: r.daysOfCover,
  }))

  const raisePo = () => {
    setReviewOpen(false)
    push({
      tone: 'success',
      title: `${bySupplier.length} purchase orders raised`,
      body: `${inr(chosenValue)} committed across ${chosen.length} lines. Suppliers notified on WhatsApp.`,
    })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <Badge tone="brand" icon={<Sparkles className="h-3 w-3" />}>
            Demand model re-ran at 5:30 AM
          </Badge>
        }
        title="Smart Restocking Intelligence"
        subtitle="Per-SKU demand forecasting turns velocity, seasonality, weather and commodity prices into a ranked purchase plan — with expected profit and supplier on every line."
        actions={
          <>
            <Button
              variant="outline"
              icon={<RefreshCw className="h-4 w-4" />}
              loading={regenerating}
              onClick={() => {
                setRegenerating(true)
                setTimeout(() => {
                  setRegenerating(false)
                  push({ tone: 'success', title: 'Plan refreshed', body: 'Demand re-forecast across 28 SKUs.' })
                }, 1200)
              }}
            >
              Recalculate
            </Button>
            <Button
              icon={<Send className="h-4 w-4" />}
              disabled={chosen.length === 0}
              onClick={() => setReviewOpen(true)}
            >
              Review order ({chosen.length})
            </Button>
          </>
        }
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Recommended order value"
            value={restockSummary.totalOrderValue}
            format={inr}
            accent={SERIES_HEX[0]}
            icon={<Package className="h-4 w-4" />}
            footer={`${restockPlan.length} SKUs across ${new Set(restockPlan.map((r) => r.supplierId)).size} suppliers`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Expected gross profit"
            value={restockSummary.totalExpectedProfit}
            format={inr}
            accent={STATUS_HEX.good}
            footer={`${((restockSummary.totalExpectedProfit / restockSummary.totalOrderValue) * 100).toFixed(1)}% blended margin`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Stock-out risk averted"
            value={restockSummary.stockoutRiskAverted}
            format={inr}
            accent={STATUS_HEX.warning}
            footer="Lost-sale exposure over the festival build"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Critical lines"
            value={restockSummary.criticalCount}
            format={(n) => String(Math.round(n))}
            accent={STATUS_HEX.critical}
            footer="Below 7 days of cover — order today"
          />
        </MetricGridItem>
      </MetricGrid>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Purchase plan"
              subtitle="Ranked by priority, then by expected profit per rupee committed"
              action={
                <SegmentedControl
                  size="sm"
                  ariaLabel="Filter by priority"
                  value={priority}
                  onChange={setPriority}
                  options={[
                    { value: 'all', label: 'All' },
                    { value: 'critical', label: 'Critical' },
                    { value: 'high', label: 'High' },
                    { value: 'medium', label: 'Medium' },
                  ]}
                />
              }
            />
            <CardBody className="pt-0">
              <ul className="space-y-3">
                {visible.map((r, i) => {
                  const meta = PRIORITY_META[r.priority]
                  const isSelected = selected.includes(r.id)
                  const open = expanded === r.id
                  return (
                    <motion.li
                      key={r.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.045, duration: 0.4 }}
                      className={cn(
                        'overflow-hidden rounded-2xl border bg-white transition-colors duration-200',
                        isSelected ? 'border-brand-200 ring-1 ring-brand-100' : 'border-line',
                      )}
                    >
                      <div className="flex items-start gap-3 p-4">
                        <button
                          onClick={() => toggle(r.id)}
                          role="checkbox"
                          aria-checked={isSelected}
                          aria-label={`Include ${r.product} in the order`}
                          className={cn(
                            'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors',
                            isSelected ? 'border-brand-600 bg-brand-600 text-white' : 'border-[#CFCFE2] bg-white',
                          )}
                        >
                          {isSelected ? <Check className="h-3 w-3" strokeWidth={3} aria-hidden /> : null}
                        </button>

                        <button onClick={() => setExpanded(open ? null : r.id)} className="min-w-0 flex-1 text-left">
                          <div className="flex flex-wrap items-center gap-2">
                            <SeverityBadge severity={meta.tone} label={meta.label} />
                            <span className="text-[11.5px] text-ink-soft num">
                              {r.daysOfCover} days of cover
                            </span>
                            <span className="text-[11.5px] text-ink-soft num">{r.confidence}% confidence</span>
                          </div>
                          <p className="mt-1.5 text-[14.5px] font-semibold tracking-[-0.01em] text-ink">
                            {r.product}
                          </p>
                          <p className="mt-1 text-[12.5px] text-ink-muted">
                            Stock {r.currentStock} · reorder at {r.reorderPoint} ·{' '}
                            <span className="font-semibold text-ink">order {r.recommendedQty}</span>
                          </p>
                          <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] text-ink-soft">
                            <Truck className="h-3 w-3" aria-hidden />
                            {r.supplier} · {r.leadDays}-day lead
                          </p>
                        </button>

                        <div className="shrink-0 text-right">
                          <p className="text-[15px] font-bold tracking-[-0.02em] text-ink num">
                            {inr(r.orderValue)}
                          </p>
                          <p className="text-[11.5px] font-semibold num" style={{ color: 'var(--success-text)' }}>
                            +{inr(r.expectedProfit)} profit
                          </p>
                          <div className="mt-2 w-20">
                            <Meter
                              value={Math.min(100, (r.currentStock / r.reorderPoint) * 100)}
                              tone={r.priority === 'critical' ? 'critical' : r.priority === 'high' ? 'warning' : 'brand'}
                              height={5}
                            />
                          </div>
                        </div>
                      </div>

                      <motion.div
                        initial={false}
                        animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-line-soft p-4">
                          <p className="text-[13px] leading-relaxed text-ink-muted text-pretty">{r.reason}</p>
                          <div className="mt-4">
                            <ModelExplanation drivers={r.drivers} confidence={r.confidence} />
                          </div>
                        </div>
                      </motion.div>
                    </motion.li>
                  )
                })}
              </ul>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Order summary" subtitle={`${chosen.length} of ${restockPlan.length} lines selected`} />
            <CardBody className="pt-0">
              <div className="space-y-3">
                <SummaryRow label="Order value" value={inr(chosenValue)} strong />
                <SummaryRow label="Expected profit" value={`+${inr(chosenProfit)}`} tone="var(--success-text)" />
                <SummaryRow
                  label="Blended margin"
                  value={chosenValue ? `${((chosenProfit / chosenValue) * 100).toFixed(1)}%` : '—'}
                />
                <SummaryRow
                  label="Cash after order"
                  value={inr(3_42_580 - chosenValue)}
                  tone={3_42_580 - chosenValue < 2_40_000 ? '#D03B3B' : undefined}
                />
              </div>

              {3_42_580 - chosenValue < 2_40_000 ? (
                <div className="mt-4 rounded-2xl border border-[#FBE7BC] bg-[#FFF6E2]/70 p-3.5">
                  <p className="text-[12.5px] font-semibold text-ink">
                    This order takes cash below the operating floor
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-ink-muted text-pretty">
                    Consider splitting it — the critical lines alone cost{' '}
                    {inr(restockPlan.filter((r) => r.priority === 'critical').reduce((a, r) => a + r.orderValue, 0))}.
                  </p>
                </div>
              ) : null}

              <div className="mt-5 border-t border-line-soft pt-4">
                <SectionLabel>By supplier</SectionLabel>
                <ul className="mt-3 space-y-2.5">
                  {bySupplier.map((s) => (
                    <li key={s.id} className="flex items-center gap-3">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-medium text-ink">{s.name}</span>
                        <span className="block text-[11px] text-ink-soft num">
                          {s.lines} lines · {s.leadDays}-day lead
                        </span>
                      </span>
                      <span className="shrink-0 text-[13px] font-semibold text-ink num">{inr(s.value)}</span>
                    </li>
                  ))}
                  {bySupplier.length === 0 ? (
                    <li className="text-[12.5px] text-ink-soft">Select lines to build an order.</li>
                  ) : null}
                </ul>
              </div>

              <Button
                className="mt-5 w-full"
                size="lg"
                disabled={chosen.length === 0}
                onClick={() => setReviewOpen(true)}
                icon={<Send className="h-4 w-4" />}
              >
                Review & raise POs
              </Button>
            </CardBody>
          </Card>

          <ChartFrame
            title="Days of stock cover"
            subtitle="Lines under 7 days need ordering today"
            labelKey="product"
            labelHeader="Product"
            rows={coverChart}
            series={[{ key: 'cover', label: 'Days of cover', color: SERIES_HEX[0], format: (n) => `${n} days` }]}
          >
            <BarSeriesChart
              data={coverChart}
              labelKey="product"
              height={260}
              horizontal
              yFormat={(n) => String(n)}
              series={[{ key: 'cover', label: 'Days of cover', color: SERIES_HEX[0], format: (n) => `${n} days` }]}
              refLines={[{ y: 7, label: '7-day floor', color: '#D03B3B' }]}
            />
          </ChartFrame>

          <div className="rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.07em] text-brand-700">
              <Sparkles className="h-3 w-3" aria-hidden /> How quantities are set
            </p>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink-muted text-pretty">
              {restockSummary.modelNote}
            </p>
          </div>
        </div>
      </div>

      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="Review purchase orders"
        description={`${chosen.length} lines across ${bySupplier.length} suppliers, totalling ${inr(chosenValue)}.`}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setReviewOpen(false)}>
              Cancel
            </Button>
            <Button onClick={raisePo} icon={<Send className="h-4 w-4" />}>
              Raise {bySupplier.length} purchase order{bySupplier.length === 1 ? '' : 's'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {bySupplier.map((s) => {
            const supplier = suppliers.find((x) => x.id === s.id)
            const lines = chosen.filter((c) => c.supplierId === s.id)
            return (
              <div key={s.id} className="rounded-2xl border border-line bg-canvas/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[13.5px] font-semibold text-ink">{s.name}</p>
                    <p className="mt-0.5 text-[11.5px] text-ink-soft">
                      {supplier?.paymentTerms} · {supplier?.contact} · {supplier?.phone}
                    </p>
                  </div>
                  <p className="text-[15px] font-bold text-ink num">{inr(s.value)}</p>
                </div>
                <ul className="mt-3 divide-y divide-line-soft border-t border-line-soft">
                  {lines.map((l) => (
                    <li key={l.id} className="flex items-center justify-between gap-4 py-2">
                      <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-muted">
                        {l.product} × {l.recommendedQty}
                      </span>
                      <span className="shrink-0 text-[12.5px] font-semibold text-ink num">
                        {inr(l.orderValue)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
            <span className="text-[13px] text-ink-muted">Expected gross profit on this order</span>
            <span className="text-[18px] font-bold num" style={{ color: 'var(--success-text)' }}>
              +{inrCompact(chosenProfit)}
            </span>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function SummaryRow({
  label,
  value,
  strong,
  tone,
}: {
  label: string
  value: string
  strong?: boolean
  tone?: string
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-[13px] text-ink-muted">{label}</span>
      <span
        className={cn('num', strong ? 'text-[17px] font-bold tracking-[-0.02em]' : 'text-[13.5px] font-semibold')}
        style={{ color: tone ?? '#0B0B14' }}
      >
        {value}
      </span>
    </div>
  )
}
