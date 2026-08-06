import { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, ClipboardList, Phone, Plus, Star, Truck } from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, SeverityBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { BarSeriesChart, Meter } from '../../components/charts/Charts'
import { CellStack, DataTable, type Column } from '../../components/ui/DataTable'
import { Drawer } from '../../components/ui/Modal'
import { purchaseOrders, suppliers } from '../../data/catalog'
import { SERIES_HEX, STATUS_HEX } from '../../lib/viz'
import { cn, inr, inrCompact, longDate } from '../../lib/utils'
import type { Supplier } from '../../data/types'

const PO_STATUS = {
  Confirmed: 'info',
  'In transit': 'good',
  Delayed: 'critical',
} as const

export default function Suppliers() {
  const { push } = useToast()
  const [selected, setSelected] = useState<Supplier | null>(null)

  const totalOutstanding = suppliers.reduce((a, s) => a + s.outstanding, 0)
  const ytdSpend = suppliers.reduce((a, s) => a + s.ytdSpend, 0)
  const avgOnTime = suppliers.reduce((a, s) => a + s.onTimeRate, 0) / suppliers.length
  const openPoValue = purchaseOrders.reduce((a, p) => a + p.value, 0)

  const spendChart = suppliers.map((s) => ({
    name: s.name.split(' ')[0]!,
    spend: s.ytdSpend,
  }))

  const reliabilityChart = suppliers.map((s) => ({
    name: s.name.split(' ')[0]!,
    onTime: s.onTimeRate,
  }))

  const poColumns: Column<(typeof purchaseOrders)[number]>[] = [
    { key: 'id', header: 'PO', render: (r) => <CellStack primary={r.id} secondary={longDate(r.raised)} /> },
    { key: 'supplier', header: 'Supplier', render: (r) => <span className="text-ink-muted">{r.supplier}</span> },
    { key: 'items', header: 'Lines', hideBelow: 'md', numeric: true, render: (r) => r.items },
    { key: 'expected', header: 'Expected', hideBelow: 'sm', render: (r) => <span className="text-ink-muted">{longDate(r.expected)}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <SeverityBadge severity={PO_STATUS[r.status]} label={r.status} />,
    },
    { key: 'value', header: 'Value', numeric: true, render: (r) => <span className="font-semibold">{inr(r.value)}</span> },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Supplier Management"
        subtitle="Vendor relationships, open purchase orders, payment terms and delivery reliability — the inputs the restocking model uses to pick who to order from."
        actions={
          <Button
            icon={<Plus className="h-4 w-4" />}
            onClick={() => push({ tone: 'info', title: 'Add supplier', body: 'Capture GSTIN, terms and categories to bring a new vendor into the model.' })}
          >
            Add supplier
          </Button>
        }
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Payable to suppliers"
            value={totalOutstanding}
            format={inr}
            accent={SERIES_HEX[2]}
            icon={<Truck className="h-4 w-4" />}
            footer="Across 3 accounts with credit terms"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Year-to-date spend"
            value={ytdSpend}
            format={inr}
            accent={SERIES_HEX[0]}
            footer={`${suppliers.length} active suppliers`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Average on-time rate"
            value={avgOnTime}
            format={(n) => `${n.toFixed(1)}%`}
            delta={-2.8}
            deltaPeriod="vs last quarter"
            accent={STATUS_HEX.warning}
            footer="Pulled down by Sri Vinayaga at 84%"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Open purchase orders"
            value={openPoValue}
            format={inr}
            accent={SERIES_HEX[3]}
            icon={<ClipboardList className="h-4 w-4" />}
            footer={`${purchaseOrders.length} POs · 1 delayed`}
          />
        </MetricGridItem>
      </MetricGrid>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 rounded-3xl border border-[#FBE7BC] bg-[#FFF6E2]/60 p-5 sm:flex-row sm:items-center"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-[#B87A00] shadow-sm">
          <AlertTriangle className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <SeverityBadge severity="warning" label="Supplier risk" />
          <p className="mt-2 text-[14.5px] font-semibold leading-snug text-ink">
            Sri Vinayaga reliability has fallen from 94% to 84% over six months
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-muted text-pretty">
            They are the sole source for snacks, personal care and household — 24% of revenue. PO-2608-01
            is already two days late. Qualify a backup before the Deepavali indent.
          </p>
        </div>
        <Button
          variant="outline"
          className="shrink-0"
          onClick={() => push({ tone: 'info', title: 'Sourcing brief created', body: 'Two Tiruppur distributors shortlisted for a trial cycle.' })}
        >
          Find alternatives
        </Button>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {suppliers.map((s, i) => {
          const utilisation = s.creditLimit ? (s.outstanding / s.creditLimit) * 100 : 0
          return (
            <motion.button
              key={s.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.45 }}
              onClick={() => setSelected(s)}
              className="flex flex-col rounded-3xl border border-white/70 bg-white/85 p-5 text-left shadow-card backdrop-blur-xl transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[14.5px] font-semibold tracking-[-0.01em] text-ink">{s.name}</p>
                  <p className="mt-0.5 truncate text-[12px] text-ink-soft">
                    {s.contact} · {s.city}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#FFF6E2] px-2 py-1 text-[11.5px] font-bold text-[#8A5A00] num">
                  <Star className="h-3 w-3 fill-current" aria-hidden />
                  {s.rating}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {s.categories.map((c) => (
                  <Badge key={c} tone="neutral">
                    {c}
                  </Badge>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line-soft pt-3.5">
                <div>
                  <p className="text-[11px] text-ink-soft">YTD spend</p>
                  <p className="mt-0.5 text-[14px] font-bold text-ink num">{inrCompact(s.ytdSpend)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-soft">Outstanding</p>
                  <p className="mt-0.5 text-[14px] font-bold text-ink num">
                    {s.outstanding ? inrCompact(s.outstanding) : '—'}
                  </p>
                </div>
              </div>

              <div className="mt-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11.5px] text-ink-soft">On-time delivery</span>
                  <span
                    className="text-[12px] font-semibold num"
                    style={{ color: s.onTimeRate >= 90 ? 'var(--success-text)' : STATUS_HEX.warning }}
                  >
                    {s.onTimeRate}%
                  </span>
                </div>
                <div className="mt-1.5">
                  <Meter value={s.onTimeRate} tone={s.onTimeRate >= 90 ? 'good' : 'warning'} height={5} />
                </div>
              </div>

              {s.creditLimit > 0 ? (
                <div className="mt-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11.5px] text-ink-soft">Credit used</span>
                    <span className="text-[12px] font-semibold text-ink num">{utilisation.toFixed(0)}%</span>
                  </div>
                  <div className="mt-1.5">
                    <Meter value={utilisation} tone={utilisation > 70 ? 'warning' : 'brand'} height={5} />
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-[11.5px] text-ink-soft">{s.paymentTerms} — no credit line</p>
              )}

              <p className="mt-auto pt-3.5 text-[11.5px] text-ink-soft">
                {s.paymentTerms} · {s.avgLeadDays}-day lead · since {new Date(s.since).getFullYear()}
              </p>
            </motion.button>
          )
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartFrame
          title="Spend by supplier"
          subtitle="Year to date"
          labelKey="name"
          labelHeader="Supplier"
          rows={spendChart}
          series={[{ key: 'spend', label: 'YTD spend', color: SERIES_HEX[0], format: inr }]}
        >
          <BarSeriesChart
            data={spendChart}
            labelKey="name"
            height={260}
            series={[{ key: 'spend', label: 'YTD spend', color: SERIES_HEX[0], format: inr }]}
          />
        </ChartFrame>

        <ChartFrame
          title="Delivery reliability"
          subtitle="On-time rate against the 90% threshold"
          labelKey="name"
          labelHeader="Supplier"
          rows={reliabilityChart}
          series={[{ key: 'onTime', label: 'On-time rate', color: SERIES_HEX[1], format: (n) => `${n}%` }]}
        >
          <BarSeriesChart
            data={reliabilityChart}
            labelKey="name"
            height={260}
            yFormat={(n) => `${n}%`}
            series={[{ key: 'onTime', label: 'On-time rate', color: SERIES_HEX[1], format: (n) => `${n}%` }]}
            refLines={[{ y: 90, label: 'Acceptable threshold', color: '#D03B3B' }]}
          />
        </ChartFrame>
      </div>

      <Card>
        <CardHeader
          title="Purchase orders"
          subtitle="Open and recently received orders across all suppliers"
          icon={<ClipboardList className="h-4 w-4" />}
        />
        <CardBody className="px-0 sm:px-0">
          <DataTable columns={poColumns} rows={purchaseOrders} rowKey={(r) => r.id} caption="Purchase orders" />
        </CardBody>
      </Card>

      <Drawer open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name ?? ''}>
        {selected ? (
          <div className="p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                <Truck className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-[15px] font-semibold text-ink">{selected.contact}</p>
                <p className="text-[12.5px] text-ink-soft num">{selected.phone}</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                { label: 'YTD spend', value: inrCompact(selected.ytdSpend) },
                { label: 'Outstanding', value: selected.outstanding ? inrCompact(selected.outstanding) : '—' },
                { label: 'On-time rate', value: `${selected.onTimeRate}%` },
                { label: 'Lead time', value: `${selected.avgLeadDays} days` },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-line bg-canvas/60 p-3.5">
                  <p className="text-[11px] text-ink-soft">{s.label}</p>
                  <p className="mt-1 text-[16px] font-bold text-ink num">{s.value}</p>
                </div>
              ))}
            </div>

            <dl className="mt-5 space-y-2.5 rounded-2xl border border-line bg-white p-4">
              {[
                ['GSTIN', selected.gstin],
                ['Payment terms', selected.paymentTerms],
                ['Credit limit', selected.creditLimit ? inr(selected.creditLimit) : 'None'],
                ['Supplying since', longDate(selected.since)],
                ['Last order', longDate(selected.lastOrder)],
                ['City', selected.city],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4">
                  <dt className="text-[12.5px] text-ink-muted">{k}</dt>
                  <dd className="text-right text-[12.5px] font-semibold text-ink num">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5">
              <SectionLabel>Categories supplied</SectionLabel>
              <div className="mt-2 flex flex-wrap gap-2">
                {selected.categories.map((c) => (
                  <Badge key={c} tone="brand">
                    {c}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <SectionLabel>Open orders</SectionLabel>
              <ul className="mt-2 space-y-2">
                {purchaseOrders
                  .filter((p) => p.supplierId === selected.id)
                  .map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-3.5 py-2.5">
                      <span className="min-w-0">
                        <span className="block text-[12.5px] font-medium text-ink">{p.id}</span>
                        <span className="block text-[11px] text-ink-soft">Expected {longDate(p.expected)}</span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-[13px] font-semibold text-ink num">{inr(p.value)}</span>
                        <SeverityBadge severity={PO_STATUS[p.status]} label={p.status} />
                      </span>
                    </li>
                  ))}
                {purchaseOrders.filter((p) => p.supplierId === selected.id).length === 0 ? (
                  <li className="text-[12.5px] text-ink-soft">No open orders.</li>
                ) : null}
              </ul>
            </div>

            <div
              className={cn(
                'mt-5 rounded-2xl border p-4',
                selected.onTimeRate >= 90 ? 'border-grow-200 bg-grow-50/60' : 'border-[#FBE7BC] bg-[#FFF6E2]/70',
              )}
            >
              <p className="text-[12.5px] font-semibold text-ink">
                {selected.onTimeRate >= 90 ? 'Reliable partner' : 'Reliability needs attention'}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-muted text-pretty">
                {selected.onTimeRate >= 90
                  ? `${selected.onTimeRate}% on-time across ${new Date().getFullYear() - new Date(selected.since).getFullYear()} years. The restocking model treats their ${selected.avgLeadDays}-day lead time as dependable.`
                  : `At ${selected.onTimeRate}% the restocking model adds a safety buffer to every order placed here, which ties up working capital.`}
              </p>
            </div>

            <div className="mt-5 flex gap-2.5 border-t border-line pt-5">
              <Button icon={<Phone className="h-4 w-4" />} onClick={() => setSelected(null)}>
                Call {selected.contact.split(' ')[0]}
              </Button>
              <Button variant="outline" onClick={() => setSelected(null)}>
                Raise a PO
              </Button>
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  )
}
