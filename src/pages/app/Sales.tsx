import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Banknote,
  CreditCard,
  Minus,
  Plus,
  Receipt,
  Search,
  ShoppingCart,
  Smartphone,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Dot, SeverityBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { BarSeriesChart, DonutChart, Heatmap, TrendChart } from '../../components/charts/Charts'
import { CellStack, DataTable, type Column } from '../../components/ui/DataTable'
import { Modal } from '../../components/ui/Modal'
import { Input, SegmentedControl, Select } from '../../components/ui/FormControls'
import { dailySales, monthToDate, today, trafficHeatmap } from '../../data/business'
import { channelMix, invoiceTotal, invoices, paymentMix, topProducts } from '../../data/transactions'
import { products } from '../../data/catalog'
import { customers } from '../../data/people'
import { SERIES_HEX, sequentialStep } from '../../lib/viz'
import { cn, inr, inrCompact, shortDate } from '../../lib/utils'
import type { Invoice } from '../../data/types'

type Range = '7d' | '30d'
type Line = { productId: string; name: string; qty: number; rate: number; gst: number }

const PAYMENT_ICON: Record<string, typeof Banknote> = {
  UPI: Smartphone,
  Cash: Banknote,
  Card: CreditCard,
  Credit: Receipt,
}

export default function Sales() {
  const { push } = useToast()
  const [range, setRange] = useState<Range>('30d')
  const [billOpen, setBillOpen] = useState(false)

  const trend = useMemo(() => {
    const src = range === '7d' ? dailySales.slice(-7) : dailySales
    return src.map((d) => ({
      date: shortDate(d.date),
      sales: d.sales,
      expenses: d.expenses,
      bills: d.bills,
    }))
  }, [range])

  const paymentData = paymentMix.map((p, i) => ({
    name: p.name,
    value: p.value,
    color: SERIES_HEX[i]!,
  }))

  const salesColumns: Column<Invoice>[] = [
    {
      key: 'id',
      header: 'Bill',
      render: (r) => <CellStack primary={r.id} secondary={shortDate(r.date)} />,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (r) => <span className="text-ink-muted">{r.customerName}</span>,
    },
    {
      key: 'items',
      header: 'Items',
      hideBelow: 'md',
      numeric: true,
      render: (r) => r.items.reduce((a, i) => a + i.qty, 0),
    },
    {
      key: 'channel',
      header: 'Channel',
      hideBelow: 'lg',
      render: (r) => <span className="text-ink-muted">{r.channel}</span>,
    },
    {
      key: 'mode',
      header: 'Payment',
      render: (r) => {
        const Icon = PAYMENT_ICON[r.mode] ?? Receipt
        return (
          <span className="inline-flex items-center gap-1.5 text-ink-muted">
            <Icon className="h-3.5 w-3.5 text-ink-soft" aria-hidden />
            {r.mode}
          </span>
        )
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <SeverityBadge
          severity={r.status === 'paid' ? 'good' : r.status === 'overdue' ? 'critical' : r.status === 'partial' ? 'warning' : 'info'}
          label={r.status === 'unpaid' ? 'Open' : r.status[0]!.toUpperCase() + r.status.slice(1)}
        />
      ),
    },
    {
      key: 'total',
      header: 'Amount',
      numeric: true,
      render: (r) => <span className="font-semibold">{inr(invoiceTotal(r))}</span>,
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Sales & Billing"
        subtitle="Every bill across counter, phone, WhatsApp and home delivery, with the payment mix and product movement behind it."
        actions={
          <Button icon={<ShoppingCart className="h-4 w-4" />} onClick={() => setBillOpen(true)}>
            New sale
          </Button>
        }
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Today's sales"
            value={today.sales}
            format={inr}
            delta={((today.sales - today.salesYesterday) / today.salesYesterday) * 100}
            deltaPeriod="vs yesterday"
            trend={dailySales.slice(-12).map((d) => d.sales)}
            accent={SERIES_HEX[0]}
            footer={`${today.billsCount} bills · ${today.footfall} footfall`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Month to date"
            value={monthToDate.revenue}
            format={inr}
            delta={((monthToDate.revenue - monthToDate.revenueLastMonthSame) / monthToDate.revenueLastMonthSame) * 100}
            deltaPeriod="vs same point last month"
            accent={SERIES_HEX[3]}
            footer={`${Math.round((monthToDate.revenue / monthToDate.target) * 100)}% of the ${inrCompact(monthToDate.target)} target`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Average bill value"
            value={today.avgTicket}
            format={inr}
            delta={3.6}
            deltaPeriod="vs last month"
            accent={SERIES_HEX[5]}
            footer="Basket grew ₹34 this quarter"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Digital payment share"
            value={today.upiShare}
            format={(n) => `${Math.round(n)}%`}
            delta={8.2}
            deltaPeriod="vs last quarter"
            accent={SERIES_HEX[1]}
            footer="UPI + card of total collections"
          />
        </MetricGridItem>
      </MetricGrid>

      <ChartFrame
        title="Sales and expenses"
        subtitle="Daily trading. The three expense spikes are supplier settlement days."
        labelKey="date"
        labelHeader="Date"
        rows={trend}
        series={[
          { key: 'sales', label: 'Sales', color: SERIES_HEX[0], format: inr },
          { key: 'expenses', label: 'Expenses', color: SERIES_HEX[1], format: inr },
        ]}
        action={
          <SegmentedControl
            size="sm"
            ariaLabel="Date range"
            value={range}
            onChange={setRange}
            options={[
              { value: '7d', label: '7 days' },
              { value: '30d', label: '30 days' },
            ]}
          />
        }
      >
        <TrendChart
          data={trend}
          labelKey="date"
          height={290}
          series={[
            { key: 'sales', label: 'Sales', color: SERIES_HEX[0], format: inr },
            { key: 'expenses', label: 'Expenses', color: SERIES_HEX[1], format: inr },
          ]}
        />
      </ChartFrame>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Payment mix" subtitle="Month to date by collection value" />
          <CardBody className="pt-0">
            <DonutChart
              data={paymentData}
              centerValue={inrCompact(paymentMix.reduce((a, p) => a + p.value, 0))}
              centerLabel="collected"
            />
            <ul className="mt-3 space-y-2">
              {paymentMix.map((p, i) => (
                <li key={p.name} className="flex items-center gap-2.5">
                  <Dot color={SERIES_HEX[i]!} />
                  <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-muted">{p.name}</span>
                  <span className="shrink-0 text-[11.5px] text-ink-soft num">{p.count} bills</span>
                  <span className="w-16 shrink-0 text-right text-[12.5px] font-semibold text-ink num">
                    {inrCompact(p.value)}
                  </span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <ChartFrame
          title="Sales by channel"
          subtitle="Month to date"
          labelKey="name"
          labelHeader="Channel"
          rows={channelMix}
          series={[{ key: 'value', label: 'Revenue', color: SERIES_HEX[3], format: inr }]}
        >
          <BarSeriesChart
            data={channelMix}
            labelKey="name"
            height={250}
            horizontal
            series={[{ key: 'value', label: 'Revenue', color: SERIES_HEX[3], format: inr }]}
          />
        </ChartFrame>

        <Card>
          <CardHeader title="Top products" subtitle="By revenue this month" icon={<TrendingUp className="h-4 w-4" />} />
          <CardBody className="pt-0">
            <ul className="space-y-3">
              {topProducts.map((p, i) => (
                <motion.li
                  key={p.name}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.35 }}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-[12.5px] font-medium text-ink">{p.name}</span>
                    <span className="shrink-0 text-[12.5px] font-semibold text-ink num">{inrCompact(p.revenue)}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                      <motion.div
                        className="h-full rounded-full bg-brand-600"
                        initial={{ width: 0 }}
                        animate={{ width: `${(p.revenue / topProducts[1]!.revenue) * 100}%` }}
                        transition={{ duration: 0.8, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                    <span className="w-11 shrink-0 text-right text-[11px] text-ink-soft num">
                      {p.margin.toFixed(1)}%
                    </span>
                  </div>
                </motion.li>
              ))}
            </ul>
            <p className="mt-4 border-t border-line-soft pt-3 text-[11.5px] leading-relaxed text-ink-soft">
              The percentage is gross margin. Milk drives footfall at 7.1%; onion is the real profit
              line at 26.1%.
            </p>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Busiest hours"
          subtitle="Average bills by hour and weekday — Saturday 7 PM is your peak"
        />
        <CardBody className="pt-0">
          <Heatmap
            rows={trafficHeatmap.days}
            cols={trafficHeatmap.hours}
            values={trafficHeatmap.values}
            colorFor={(v, max) => sequentialStep(v / max)}
            format={(v) => String(v)}
            caption="Average bills by hour of day and day of week"
          />
          <p className="mt-4 text-[12px] leading-relaxed text-ink-soft text-pretty">
            Weekday evenings between 5 and 8 PM carry 41% of weekly bills. The Saturday evening peak is
            where a second counter would pay for itself.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Sales history" subtitle="Most recent bills first" icon={<Receipt className="h-4 w-4" />} />
        <CardBody className="px-0 sm:px-0">
          <DataTable
            columns={salesColumns}
            rows={invoices}
            rowKey={(r) => r.id}
            caption="Sales history"
            empty={
              <EmptyState
                icon={<Receipt className="h-6 w-6" />}
                title="No sales yet"
                description="Bills you record will appear here with their payment status and channel."
              />
            }
          />
        </CardBody>
      </Card>

      <BillingModal open={billOpen} onClose={() => setBillOpen(false)} onDone={(total, mode) => {
        setBillOpen(false)
        push({ tone: 'success', title: 'Sale recorded', body: `${inr(total)} collected via ${mode}. Receipt ready to print or share.` })
      }} />
    </div>
  )
}

function BillingModal({
  open,
  onClose,
  onDone,
}: {
  open: boolean
  onClose: () => void
  onDone: (total: number, mode: string) => void
}) {
  const [query, setQuery] = useState('')
  const [lines, setLines] = useState<Line[]>([])
  const [customerId, setCustomerId] = useState('CUS-012')
  const [mode, setMode] = useState('UPI')

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return products.slice(0, 6)
    return products
      .filter((p) => p.name.toLowerCase().includes(q) || p.tamil.includes(query) || p.id.toLowerCase().includes(q))
      .slice(0, 8)
  }, [query])

  const add = (id: string) => {
    const p = products.find((x) => x.id === id)!
    setLines((l) => {
      const existing = l.find((x) => x.productId === id)
      if (existing) return l.map((x) => (x.productId === id ? { ...x, qty: x.qty + 1 } : x))
      return [...l, { productId: id, name: p.name, qty: 1, rate: p.sellPrice, gst: p.gst }]
    })
  }

  const setQty = (id: string, delta: number) =>
    setLines((l) =>
      l
        .map((x) => (x.productId === id ? { ...x, qty: Math.max(0, x.qty + delta) } : x))
        .filter((x) => x.qty > 0),
    )

  const subtotal = lines.reduce((a, l) => a + l.qty * l.rate, 0)
  const gst = lines.reduce((a, l) => a + (l.qty * l.rate * l.gst) / 100, 0)
  const total = Math.round(subtotal + gst)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New sale"
      description="Search a product, set quantities, pick a payment mode. GST is applied per HSN slab automatically."
      size="xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={lines.length === 0} onClick={() => onDone(total, mode)}>
            Collect {inr(total)}
          </Button>
        </>
      }
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <Input
            label="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            icon={<Search className="h-4 w-4" />}
            placeholder="Rice, oil, பால்…"
          />
          <ul className="mt-3 max-h-[280px] space-y-1.5 overflow-y-auto pr-1">
            {results.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => add(p.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-line bg-white px-3 py-2.5 text-left transition-colors hover:border-brand-200 hover:bg-brand-50/50"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-ink">{p.name}</span>
                    <span className="block truncate text-[11.5px] text-ink-soft">
                      {p.tamil} · {p.stock} in stock · GST {p.gst}%
                    </span>
                  </span>
                  <span className="shrink-0 text-[13px] font-semibold text-ink num">₹{p.sellPrice}</span>
                  <Plus className="h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col">
          <Select
            label="Customer"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            options={customers.map((c) => ({ value: c.id, label: c.name }))}
          />

          <div className="mt-4 min-h-[150px] flex-1 rounded-2xl border border-line bg-canvas/60 p-3">
            {lines.length === 0 ? (
              <p className="py-10 text-center text-[13px] text-ink-soft">
                No items yet — search on the left to add.
              </p>
            ) : (
              <ul className="space-y-2">
                {lines.map((l) => (
                  <li key={l.productId} className="flex items-center gap-2.5 rounded-xl bg-white p-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-medium text-ink">{l.name}</span>
                      <span className="block text-[11px] text-ink-soft num">
                        ₹{l.rate} × {l.qty} · GST {l.gst}%
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1">
                      <button
                        onClick={() => setQty(l.productId, -1)}
                        aria-label={`Reduce ${l.name}`}
                        className="grid h-6 w-6 place-items-center rounded-md border border-line text-ink-muted hover:bg-black/5"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-[12.5px] font-semibold num">{l.qty}</span>
                      <button
                        onClick={() => setQty(l.productId, 1)}
                        aria-label={`Add ${l.name}`}
                        className="grid h-6 w-6 place-items-center rounded-md border border-line text-ink-muted hover:bg-black/5"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => setLines((ls) => ls.filter((x) => x.productId !== l.productId))}
                        aria-label={`Remove ${l.name}`}
                        className="ml-1 grid h-6 w-6 place-items-center rounded-md text-ink-faint hover:bg-[#FDECEC] hover:text-status-critical"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </span>
                    <span className="w-16 shrink-0 text-right text-[12.5px] font-semibold text-ink num">
                      {inr(Math.round(l.qty * l.rate * (1 + l.gst / 100)))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4">
            <SectionLabel>Payment mode</SectionLabel>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {['UPI', 'Cash', 'Card', 'Credit'].map((m) => {
                const Icon = PAYMENT_ICON[m] ?? Receipt
                return (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={cn(
                      'flex flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 transition-colors',
                      mode === m ? 'border-brand-300 bg-brand-50 text-brand-700' : 'border-line bg-white text-ink-muted hover:border-brand-200',
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                    <span className="text-[11.5px] font-semibold">{m}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <dl className="mt-4 space-y-2 border-t border-line pt-3.5">
            <div className="flex justify-between text-[13px]">
              <dt className="text-ink-muted">Subtotal</dt>
              <dd className="font-medium text-ink num">{inr(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-[13px]">
              <dt className="text-ink-muted">GST</dt>
              <dd className="font-medium text-ink num">{inr(Math.round(gst))}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2.5">
              <dt className="text-[14px] font-semibold text-ink">Total</dt>
              <dd className="text-[19px] font-bold tracking-[-0.02em] text-ink num">{inr(total)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </Modal>
  )
}
