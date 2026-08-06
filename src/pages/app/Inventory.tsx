import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Boxes, Clock, Package, Plus, Search, TrendingUp } from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, SeverityBadge } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Tabs } from '../../components/ui/Tabs'
import { useToast } from '../../components/ui/useToast'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { BarSeriesChart, Meter } from '../../components/charts/Charts'
import { CellStack, DataTable, type Column } from '../../components/ui/DataTable'
import { Modal } from '../../components/ui/Modal'
import { Input, Select } from '../../components/ui/FormControls'
import { categoryMix, inventoryStats, products, supplierById } from '../../data/catalog'
import { SERIES_HEX, STATUS_HEX } from '../../lib/viz'
import { cn, inr, inrCompact, longDate } from '../../lib/utils'
import type { Product } from '../../data/types'

const DEMO_TODAY = new Date('2026-08-07')

function daysToExpiry(p: Product) {
  if (!p.expiry) return null
  return Math.round((new Date(p.expiry).getTime() - DEMO_TODAY.getTime()) / 864e5)
}

type View = 'all' | 'low' | 'expiring' | 'healthy'

export default function Inventory() {
  const { push } = useToast()
  const [view, setView] = useState<View>('all')
  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [detail, setDetail] = useState<Product | null>(null)

  const enriched = useMemo(
    () =>
      products.map((p) => {
        const expiry = daysToExpiry(p)
        const coverDays = Math.round((p.stock / (p.monthlyVelocity / 30)) * 10) / 10
        const status: View = p.stock < p.reorderPoint ? 'low' : expiry !== null && expiry <= 7 ? 'expiring' : 'healthy'
        return { ...p, expiryDays: expiry, coverDays, status }
      }),
    [],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return enriched.filter((p) => {
      const viewOk =
        view === 'all' ||
        (view === 'low' && p.stock < p.reorderPoint) ||
        (view === 'expiring' && p.expiryDays !== null && p.expiryDays <= 7) ||
        (view === 'healthy' && p.status === 'healthy')
      const qOk = !q || p.name.toLowerCase().includes(q) || p.tamil.includes(query) || p.id.toLowerCase().includes(q)
      return viewOk && qOk
    })
  }, [enriched, view, query])

  const lowCount = enriched.filter((p) => p.stock < p.reorderPoint).length
  const expiringCount = enriched.filter((p) => p.expiryDays !== null && p.expiryDays <= 7).length

  const categoryRows = categoryMix.map((c) => ({ name: c.name, revenue: c.revenue, margin: c.margin }))

  const columns: Column<(typeof enriched)[number]>[] = [
    {
      key: 'product',
      header: 'Product',
      render: (p) => <CellStack primary={p.name} secondary={`${p.tamil} · ${p.id}`} />,
    },
    {
      key: 'category',
      header: 'Category',
      hideBelow: 'lg',
      render: (p) => <Badge tone="neutral">{p.category}</Badge>,
    },
    {
      key: 'stock',
      header: 'Stock',
      numeric: true,
      render: (p) => (
        <div className="flex flex-col items-end gap-1">
          <span className="font-semibold">
            {p.stock} <span className="text-[11px] font-normal text-ink-soft">{p.unit}</span>
          </span>
          <div className="w-16">
            <Meter
              value={Math.min(100, (p.stock / (p.reorderPoint * 1.8)) * 100)}
              tone={p.stock < p.reorderPoint ? 'critical' : p.stock < p.reorderPoint * 1.3 ? 'warning' : 'good'}
              height={4}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'cover',
      header: 'Cover',
      hideBelow: 'md',
      numeric: true,
      render: (p) => (
        <span style={{ color: p.coverDays < 7 ? STATUS_HEX.critical : '#5B5B72' }}>{p.coverDays}d</span>
      ),
    },
    {
      key: 'expiry',
      header: 'Expiry',
      hideBelow: 'lg',
      render: (p) =>
        p.expiryDays === null ? (
          <span className="text-ink-faint">—</span>
        ) : (
          <span
            className="text-[12.5px] font-medium"
            style={{ color: p.expiryDays <= 3 ? STATUS_HEX.critical : p.expiryDays <= 7 ? STATUS_HEX.warning : '#5B5B72' }}
          >
            {p.expiryDays}d
          </span>
        ),
    },
    {
      key: 'value',
      header: 'Stock value',
      numeric: true,
      render: (p) => <span className="font-semibold">{inr(p.stock * p.costPrice)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) =>
        p.stock < p.reorderPoint ? (
          <SeverityBadge severity="critical" label="Reorder" />
        ) : p.expiryDays !== null && p.expiryDays <= 7 ? (
          <SeverityBadge severity="warning" label="Expiring" />
        ) : (
          <SeverityBadge severity="good" label="Healthy" />
        ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Inventory Management"
        subtitle="Stock levels, cover days, expiry exposure and valuation across every SKU — with the restocking model watching each line."
        actions={
          <>
            <ButtonLink to="/app/restocking" variant="outline" icon={<TrendingUp className="h-4 w-4" />}>
              Restock plan
            </ButtonLink>
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
              Add stock
            </Button>
          </>
        }
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Stock value at cost"
            value={inventoryStats.stockValue}
            format={inr}
            accent={SERIES_HEX[0]}
            icon={<Boxes className="h-4 w-4" />}
            footer={`${inrCompact(inventoryStats.retailValue)} at retail · ${inventoryStats.totalSkus} SKUs`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Below reorder point"
            value={lowCount}
            format={(n) => String(Math.round(n))}
            accent={STATUS_HEX.critical}
            icon={<AlertTriangle className="h-4 w-4" />}
            footer="Order today to avoid a stock-out"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Expiring within 7 days"
            value={expiringCount}
            format={(n) => String(Math.round(n))}
            accent={STATUS_HEX.warning}
            icon={<Clock className="h-4 w-4" />}
            footer="Clear with a counter bundle before write-off"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Inventory turnover"
            value={inventoryStats.turnoverRate}
            format={(n) => `${n.toFixed(1)}×`}
            delta={6.2}
            deltaPeriod="vs last quarter"
            accent={STATUS_HEX.good}
            footer="Annualised, above the 7.5× category median"
          />
        </MetricGridItem>
      </MetricGrid>

      {(lowCount > 0 || expiringCount > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-[#F7CFCF] bg-[#FDECEC]/60 p-5"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-status-critical" aria-hidden />
              <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#95201F]">
                {lowCount} lines below reorder point
              </p>
            </div>
            <ul className="mt-3 space-y-1.5">
              {enriched
                .filter((p) => p.stock < p.reorderPoint)
                .slice(0, 4)
                .map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 text-[12.5px]">
                    <span className="min-w-0 truncate text-ink">{p.name}</span>
                    <span className="shrink-0 font-semibold text-ink num">
                      {p.stock} / {p.reorderPoint}
                    </span>
                  </li>
                ))}
            </ul>
            <ButtonLink to="/app/restocking" size="sm" className="mt-4">
              Open the restock plan
            </ButtonLink>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="rounded-3xl border border-[#FBE7BC] bg-[#FFF6E2]/60 p-5"
          >
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#B87A00]" aria-hidden />
              <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#8A5A00]">
                Expiry exposure
              </p>
            </div>
            <ul className="mt-3 space-y-1.5">
              {enriched
                .filter((p) => p.expiryDays !== null && p.expiryDays <= 21)
                .sort((a, b) => (a.expiryDays ?? 0) - (b.expiryDays ?? 0))
                .slice(0, 4)
                .map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 text-[12.5px]">
                    <span className="min-w-0 truncate text-ink">{p.name}</span>
                    <span className="shrink-0 font-semibold text-ink num">
                      {p.expiryDays}d · {inr(p.stock * p.costPrice)}
                    </span>
                  </li>
                ))}
            </ul>
            <p className="mt-3.5 text-[12px] leading-relaxed text-ink-muted text-pretty">
              Bundling the 34 expiring curd cups with milk at ₹24 clears them at a thin positive
              margin instead of a ₹748 write-off.
            </p>
          </motion.div>
        </div>
      )}

      <ChartFrame
        title="Revenue by category"
        subtitle="Month to date. The percentage beside each bar in the table view is gross margin."
        labelKey="name"
        labelHeader="Category"
        rows={categoryRows}
        series={[{ key: 'revenue', label: 'Revenue', color: SERIES_HEX[0], format: inr }]}
        footnote="Fresh produce carries the highest margin at 28.4% but only 8.6% of revenue. Staples are the reverse — the biggest line at the thinnest margin."
      >
        <BarSeriesChart
          data={categoryRows}
          labelKey="name"
          height={300}
          horizontal
          series={[{ key: 'revenue', label: 'Revenue', color: SERIES_HEX[0], format: inr }]}
        />
      </ChartFrame>

      <Card>
        <CardHeader title="All products" subtitle="Select a row for supplier, pricing and movement detail" icon={<Package className="h-4 w-4" />} />
        <div className="flex flex-col gap-3 px-5 sm:px-6">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            icon={<Search className="h-4 w-4" />}
            placeholder="Search by name, Tamil name or SKU…"
            aria-label="Search products"
          />
          <Tabs
            value={view}
            onChange={setView}
            tabs={[
              { value: 'all', label: 'All', count: enriched.length },
              { value: 'low', label: 'Low stock', count: lowCount },
              { value: 'expiring', label: 'Expiring', count: expiringCount },
              { value: 'healthy', label: 'Healthy', count: enriched.filter((p) => p.status === 'healthy').length },
            ]}
          />
        </div>
        <CardBody className="px-0 pt-3 sm:px-0">
          <DataTable
            columns={columns}
            rows={filtered}
            rowKey={(p) => p.id}
            onRowClick={(p) => setDetail(p)}
            caption="Product inventory"
            empty={
              <EmptyState
                icon={<Package className="h-6 w-6" />}
                title="No products match"
                description="Adjust the filter or clear the search to see the full catalogue."
              />
            }
          />
        </CardBody>
      </Card>

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.name ?? ''}
        description={detail ? `${detail.tamil} · ${detail.id} · HSN ${detail.hsn}` : ''}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDetail(null)}>
              Close
            </Button>
            <ButtonLink to="/app/restocking">View in restock plan</ButtonLink>
          </>
        }
      >
        {detail ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'In stock', value: `${detail.stock} ${detail.unit}` },
                { label: 'Reorder at', value: String(detail.reorderPoint) },
                { label: 'Cost price', value: `₹${detail.costPrice}` },
                { label: 'Sell price', value: `₹${detail.sellPrice}` },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-line bg-canvas/60 p-3.5">
                  <p className="text-[11px] text-ink-soft">{s.label}</p>
                  <p className="mt-1 text-[15px] font-bold text-ink num">{s.value}</p>
                </div>
              ))}
            </div>

            <dl className="space-y-2.5 rounded-2xl border border-line bg-white p-4">
              {[
                ['Category', detail.category],
                ['GST slab', `${detail.gst}%`],
                ['Gross margin', `${(((detail.sellPrice - detail.costPrice) / detail.sellPrice) * 100).toFixed(1)}%`],
                ['Monthly velocity', `${detail.monthlyVelocity} ${detail.unit}`],
                ['Days of cover', `${Math.round((detail.stock / (detail.monthlyVelocity / 30)) * 10) / 10} days`],
                ['Stock value at cost', inr(detail.stock * detail.costPrice)],
                ['Supplier', supplierById(detail.supplierId)?.name ?? '—'],
                ['Lead time', `${supplierById(detail.supplierId)?.avgLeadDays ?? '—'} days`],
                ...(detail.expiry ? ([['Expires', longDate(detail.expiry)]] as [string, string][]) : []),
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4">
                  <dt className="text-[12.5px] text-ink-muted">{k}</dt>
                  <dd className="text-right text-[13px] font-semibold text-ink num">{v}</dd>
                </div>
              ))}
            </dl>

            <div
              className={cn(
                'rounded-2xl border p-4',
                detail.stock < detail.reorderPoint
                  ? 'border-[#F7CFCF] bg-[#FDECEC]/60'
                  : 'border-grow-200 bg-grow-50/60',
              )}
            >
              <p className="text-[13px] font-semibold text-ink">
                {detail.stock < detail.reorderPoint
                  ? 'This line is below its reorder point'
                  : 'Stock level is healthy'}
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted text-pretty">
                {detail.stock < detail.reorderPoint
                  ? `At ${detail.monthlyVelocity} units a month you have roughly ${Math.round((detail.stock / (detail.monthlyVelocity / 30)) * 10) / 10} days of cover, against a ${supplierById(detail.supplierId)?.avgLeadDays}-day supplier lead time.`
                  : `Cover runs to ${Math.round((detail.stock / (detail.monthlyVelocity / 30)) * 10) / 10} days, comfortably beyond the ${supplierById(detail.supplierId)?.avgLeadDays}-day lead time.`}
              </p>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add stock"
        description="Record a goods-inward entry. Stock levels and valuation update immediately."
        footer={
          <>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setAddOpen(false)
                push({ tone: 'success', title: 'Stock added', body: 'Inventory updated and the restock plan recalculated.' })
              }}
            >
              Add to inventory
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label="Product"
            options={products.map((p) => ({ value: p.id, label: `${p.name} — ${p.stock} in stock` }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Quantity received" inputMode="numeric" placeholder="0" />
            <Input label="Cost per unit" inputMode="numeric" suffix="₹" placeholder="0" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Batch / invoice reference" placeholder="PO-2608-04" />
            <Input label="Expiry date" type="date" hint="If applicable" />
          </div>
          <p className="rounded-2xl border border-brand-100 bg-brand-50/50 p-4 text-[12.5px] leading-relaxed text-ink-muted">
            Goods-inward entries reconcile against open purchase orders automatically. Any quantity or
            price variance is flagged for review on the Suppliers page.
          </p>
        </div>
      </Modal>
    </div>
  )
}
