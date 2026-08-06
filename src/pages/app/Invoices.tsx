import { useMemo, useState } from 'react'
import {
  Download,
  FileText,
  Printer,
  Receipt,
  Search,
  Send,
  Share2,
} from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, SeverityBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { Tabs } from '../../components/ui/Tabs'
import { useToast } from '../../components/ui/useToast'
import { CellStack, DataTable, type Column } from '../../components/ui/DataTable'
import { Modal } from '../../components/ui/Modal'
import { Input } from '../../components/ui/FormControls'
import {
  invoiceBalance,
  invoiceGst,
  invoiceSubtotal,
  invoiceTotal,
  invoices,
} from '../../data/transactions'
import { gstSummary } from '../../data/system'
import { business } from '../../data/business'
import { customers } from '../../data/people'
import { productById } from '../../data/catalog'
import { SERIES_HEX, STATUS_HEX } from '../../lib/viz'
import { download, inr, longDate, toCsv } from '../../lib/utils'
import type { Invoice } from '../../data/types'

type Filter = 'all' | 'unpaid' | 'partial' | 'overdue' | 'paid'

export default function Invoices() {
  const { push } = useToast()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Invoice | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return invoices.filter((i) => {
      const matchesFilter = filter === 'all' || i.status === filter
      const matchesQuery =
        !q || i.id.toLowerCase().includes(q) || i.customerName.toLowerCase().includes(q)
      return matchesFilter && matchesQuery
    })
  }, [filter, query])

  const totals = useMemo(() => {
    const billed = invoices.reduce((a, i) => a + invoiceTotal(i), 0)
    const collected = invoices.reduce((a, i) => a + i.paidAmount, 0)
    const outstanding = invoices.reduce((a, i) => a + invoiceBalance(i), 0)
    const overdue = invoices.filter((i) => i.status === 'overdue').reduce((a, i) => a + invoiceBalance(i), 0)
    return { billed, collected, outstanding, overdue }
  }, [])

  const columns: Column<Invoice>[] = [
    {
      key: 'id',
      header: 'Invoice',
      render: (r) => <CellStack primary={r.id} secondary={longDate(r.date)} />,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (r) => <CellStack primary={r.customerName} secondary={r.channel} />,
    },
    {
      key: 'due',
      header: 'Due',
      hideBelow: 'md',
      render: (r) => <span className="text-ink-muted">{longDate(r.dueDate)}</span>,
    },
    {
      key: 'gst',
      header: 'GST',
      hideBelow: 'lg',
      numeric: true,
      render: (r) => <span className="text-ink-muted">{inr(Math.round(invoiceGst(r)))}</span>,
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
      key: 'balance',
      header: 'Balance',
      hideBelow: 'sm',
      numeric: true,
      render: (r) => (
        <span style={{ color: invoiceBalance(r) > 0 ? STATUS_HEX.critical : 'var(--success-text)' }} className="font-medium">
          {invoiceBalance(r) > 0 ? inr(invoiceBalance(r)) : 'Settled'}
        </span>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      numeric: true,
      render: (r) => <span className="font-semibold">{inr(invoiceTotal(r))}</span>,
    },
  ]

  const exportAll = () => {
    download(
      'finpulse-invoices.csv',
      toCsv(
        invoices.map((i) => ({
          Invoice: i.id,
          Date: i.date,
          Customer: i.customerName,
          Channel: i.channel,
          Mode: i.mode,
          Subtotal: Math.round(invoiceSubtotal(i)),
          GST: Math.round(invoiceGst(i)),
          Total: invoiceTotal(i),
          Paid: i.paidAmount,
          Balance: invoiceBalance(i),
          Status: i.status,
        })),
      ),
      'text/csv',
    )
    push({ tone: 'success', title: 'Exported', body: `${invoices.length} invoices written to CSV.` })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Invoice Generator"
        subtitle="GST-compliant invoicing with per-product HSN codes and slab rates. Everything here flows straight into the GSTR-1 filing pack."
        actions={
          <>
            <Button variant="outline" icon={<Download className="h-4 w-4" />} onClick={exportAll}>
              Export
            </Button>
            <Button icon={<Receipt className="h-4 w-4" />} onClick={() => setOpen(invoices[0]!)}>
              New invoice
            </Button>
          </>
        }
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard label="Total billed" value={totals.billed} format={inr} accent={SERIES_HEX[0]} footer={`${invoices.length} invoices in this period`} />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard label="Collected" value={totals.collected} format={inr} accent={STATUS_HEX.good} footer={`${Math.round((totals.collected / totals.billed) * 100)}% of billed value`} />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard label="Outstanding" value={totals.outstanding} format={inr} accent={STATUS_HEX.warning} footer="Awaiting payment across all terms" />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard label="Overdue" value={totals.overdue} format={inr} accent={STATUS_HEX.critical} footer="Past the agreed due date" />
        </MetricGridItem>
      </MetricGrid>

      {/* GST pack */}
      <Card>
        <CardHeader
          title={`GST summary — ${gstSummary.period}`}
          subtitle={`Due ${longDate(gstSummary.dueDate)} · ${gstSummary.status}`}
          icon={<FileText className="h-4 w-4" />}
          action={
            <Button
              size="sm"
              variant="outline"
              icon={<Download className="h-3.5 w-3.5" />}
              onClick={() =>
                push({ tone: 'success', title: 'GSTR-1 pack generated', body: 'Portal-ready JSON and the HSN summary downloaded.' })
              }
            >
              Download pack
            </Button>
          }
        />
        <CardBody className="pt-0">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Taxable value', value: inr(gstSummary.taxableValue) },
              { label: 'Total tax', value: inr(gstSummary.totalTax), sub: `CGST ${inr(gstSummary.cgst)} · SGST ${inr(gstSummary.sgst)}` },
              { label: 'Input credit', value: inr(gstSummary.inputCredit) },
              { label: 'Net payable', value: inr(gstSummary.netPayable), accent: true },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-line bg-canvas/60 p-4">
                <p className="text-[11.5px] text-ink-soft">{s.label}</p>
                <p
                  className="mt-1.5 text-[19px] font-bold tracking-[-0.025em] num"
                  style={{ color: s.accent ? '#6C3EF4' : '#0B0B14' }}
                >
                  {s.value}
                </p>
                {s.sub ? <p className="mt-0.5 text-[11px] text-ink-soft num">{s.sub}</p> : null}
              </div>
            ))}
          </div>

          <div className="mt-4">
            <SectionLabel>By slab</SectionLabel>
            <div className="mt-3 flex flex-wrap gap-2">
              {gstSummary.slabs.map((s) => (
                <div key={s.rate} className="rounded-xl border border-line bg-white px-3.5 py-2.5">
                  <p className="text-[11px] font-semibold text-ink-soft">{s.rate} slab</p>
                  <p className="mt-0.5 text-[13.5px] font-semibold text-ink num">{inr(s.taxable)}</p>
                  <p className="text-[11px] text-ink-soft num">tax {inr(s.tax)}</p>
                </div>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="All invoices" subtitle="Select any row for the full invoice and receipt view" />
        <div className="flex flex-col gap-3 px-5 sm:px-6">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            icon={<Search className="h-4 w-4" />}
            placeholder="Search invoice number or customer…"
            aria-label="Search invoices"
          />
          <Tabs
            value={filter}
            onChange={setFilter}
            tabs={[
              { value: 'all', label: 'All', count: invoices.length },
              { value: 'unpaid', label: 'Open', count: invoices.filter((i) => i.status === 'unpaid').length },
              { value: 'partial', label: 'Partial', count: invoices.filter((i) => i.status === 'partial').length },
              { value: 'overdue', label: 'Overdue', count: invoices.filter((i) => i.status === 'overdue').length },
              { value: 'paid', label: 'Paid', count: invoices.filter((i) => i.status === 'paid').length },
            ]}
          />
        </div>
        <CardBody className="px-0 pt-3 sm:px-0">
          <DataTable
            columns={columns}
            rows={filtered}
            rowKey={(r) => r.id}
            onRowClick={setOpen}
            caption="Invoice list"
            empty={
              <EmptyState
                icon={<Receipt className="h-6 w-6" />}
                title="No invoices match"
                description="Adjust the filter or clear the search to see the full list."
              />
            }
          />
        </CardBody>
      </Card>

      <InvoiceDetail invoice={open} onClose={() => setOpen(null)} />
    </div>
  )
}

function InvoiceDetail({ invoice, onClose }: { invoice: Invoice | null; onClose: () => void }) {
  const { push } = useToast()
  if (!invoice) return null

  const customer = customers.find((c) => c.id === invoice.customerId)
  const subtotal = invoiceSubtotal(invoice)
  const gst = invoiceGst(invoice)
  const total = invoiceTotal(invoice)
  const balance = invoiceBalance(invoice)

  return (
    <Modal
      open={Boolean(invoice)}
      onClose={onClose}
      title={invoice.id}
      description={`${invoice.customerName} · ${longDate(invoice.date)}`}
      size="lg"
      footer={
        <>
          <Button
            variant="ghost"
            icon={<Printer className="h-4 w-4" />}
            onClick={() => push({ tone: 'info', title: 'Sent to printer', body: 'Thermal receipt formatted for an 80mm roll.' })}
          >
            Print
          </Button>
          <Button
            variant="outline"
            icon={<Share2 className="h-4 w-4" />}
            onClick={() => push({ tone: 'success', title: 'Shared on WhatsApp', body: `Invoice sent to ${customer?.phone ?? 'the customer'}.` })}
          >
            Share
          </Button>
          {balance > 0 ? (
            <Button
              icon={<Send className="h-4 w-4" />}
              onClick={() => {
                onClose()
                push({ tone: 'success', title: 'Payment reminder sent', body: `${inr(balance)} balance flagged to ${invoice.customerName}.` })
              }}
            >
              Send reminder
            </Button>
          ) : null}
        </>
      }
    >
      <div className="rounded-2xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <p className="text-[15px] font-bold tracking-[-0.015em] text-ink">{business.legalName}</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-ink-muted">
              {business.address}
              <br />
              {business.city}, {business.state} {business.pincode}
            </p>
            <p className="mt-1.5 text-[11.5px] text-ink-soft num">GSTIN {business.gstin}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-ink-soft">Tax invoice</p>
            <p className="mt-1 text-[15px] font-bold text-ink num">{invoice.id}</p>
            <p className="mt-1 text-[11.5px] text-ink-muted num">Issued {longDate(invoice.date)}</p>
            <p className="text-[11.5px] text-ink-muted num">Due {longDate(invoice.dueDate)}</p>
            <div className="mt-2 flex justify-end">
              <SeverityBadge
                severity={invoice.status === 'paid' ? 'good' : invoice.status === 'overdue' ? 'critical' : invoice.status === 'partial' ? 'warning' : 'info'}
                label={invoice.status === 'unpaid' ? 'Open' : invoice.status[0]!.toUpperCase() + invoice.status.slice(1)}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-4 border-b border-line py-4">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.07em] text-ink-soft">Bill to</p>
            <p className="mt-1.5 text-[13.5px] font-semibold text-ink">{invoice.customerName}</p>
            {customer && customer.phone !== '—' ? (
              <p className="text-[11.5px] text-ink-muted num">{customer.phone}</p>
            ) : null}
            {customer ? <p className="text-[11.5px] text-ink-muted">{customer.area}</p> : null}
          </div>
          <div className="text-right">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.07em] text-ink-soft">Payment</p>
            <p className="mt-1.5 text-[13.5px] font-semibold text-ink">{invoice.mode}</p>
            <p className="text-[11.5px] text-ink-muted">{invoice.channel}</p>
          </div>
        </div>

        <div className="overflow-x-auto py-2">
          <table className="w-full min-w-[440px] border-collapse text-left">
            <caption className="sr-only">Invoice line items</caption>
            <thead>
              <tr className="border-b border-line-soft">
                {['Item', 'HSN', 'Qty', 'Rate', 'GST', 'Amount'].map((h, i) => (
                  <th
                    key={h}
                    className={`py-2 text-[10.5px] font-semibold uppercase tracking-[0.055em] text-ink-soft ${i > 1 ? 'text-right' : ''} ${i === 0 ? 'pr-3' : 'px-3'}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => {
                const product = productById(item.productId)
                const amount = item.qty * item.rate
                return (
                  <tr key={item.productId} className="border-b border-line-soft last:border-0">
                    <td className="py-2.5 pr-3 text-[12.5px] font-medium text-ink">{item.name}</td>
                    <td className="px-3 py-2.5 text-[11.5px] text-ink-soft num">{product?.hsn ?? '—'}</td>
                    <td className="px-3 py-2.5 text-right text-[12.5px] text-ink-muted num">{item.qty}</td>
                    <td className="px-3 py-2.5 text-right text-[12.5px] text-ink-muted num">₹{item.rate}</td>
                    <td className="px-3 py-2.5 text-right text-[12.5px] text-ink-muted num">{item.gst}%</td>
                    <td className="px-3 py-2.5 text-right text-[12.5px] font-semibold text-ink num">{inr(amount)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end border-t border-line pt-4">
          <dl className="w-full max-w-[260px] space-y-2">
            <div className="flex justify-between text-[12.5px]">
              <dt className="text-ink-muted">Subtotal</dt>
              <dd className="font-medium text-ink num">{inr(Math.round(subtotal))}</dd>
            </div>
            <div className="flex justify-between text-[12.5px]">
              <dt className="text-ink-muted">CGST</dt>
              <dd className="font-medium text-ink num">{inr(Math.round(gst / 2))}</dd>
            </div>
            <div className="flex justify-between text-[12.5px]">
              <dt className="text-ink-muted">SGST</dt>
              <dd className="font-medium text-ink num">{inr(Math.round(gst / 2))}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2">
              <dt className="text-[13.5px] font-semibold text-ink">Total</dt>
              <dd className="text-[17px] font-bold tracking-[-0.02em] text-ink num">{inr(total)}</dd>
            </div>
            {invoice.paidAmount > 0 ? (
              <div className="flex justify-between text-[12.5px]">
                <dt className="text-ink-muted">Paid</dt>
                <dd className="font-medium num" style={{ color: 'var(--success-text)' }}>
                  −{inr(invoice.paidAmount)}
                </dd>
              </div>
            ) : null}
            {balance > 0 ? (
              <div className="flex justify-between rounded-lg bg-[#FDECEC] px-2.5 py-2">
                <dt className="text-[12.5px] font-semibold text-ink">Balance due</dt>
                <dd className="text-[13.5px] font-bold num" style={{ color: STATUS_HEX.critical }}>
                  {inr(balance)}
                </dd>
              </div>
            ) : (
              <div className="flex justify-between rounded-lg bg-grow-50 px-2.5 py-2">
                <dt className="text-[12.5px] font-semibold text-ink">Settled in full</dt>
                <dd className="text-[13.5px] font-bold num" style={{ color: 'var(--success-text)' }}>
                  ✓
                </dd>
              </div>
            )}
          </dl>
        </div>

        <p className="mt-5 border-t border-line-soft pt-3 text-[10.5px] leading-relaxed text-ink-soft">
          This is a computer-generated tax invoice under the GST Act. Goods once sold are not
          returnable unless damaged. FSSAI licence {business.fssai}.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge tone="neutral">{invoice.channel}</Badge>
        <Badge tone="neutral">{invoice.mode}</Badge>
        <Badge tone="brand">{invoice.items.length} line items</Badge>
      </div>
    </Modal>
  )
}
