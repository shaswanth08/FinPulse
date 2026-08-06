import { useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, FileSpreadsheet, FileText, Clock } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { Tabs } from '../../components/ui/Tabs'
import { useToast } from '../../components/ui/useToast'
import { Modal } from '../../components/ui/Modal'
import { Select } from '../../components/ui/FormControls'
import { gstSummary, reportTemplates } from '../../data/system'
import { monthlyHistory } from '../../data/business'
import { invoices, invoiceGst, invoiceSubtotal, invoiceTotal } from '../../data/transactions'
import { customers } from '../../data/people'
import { products } from '../../data/catalog'
import { SERIES_HEX } from '../../lib/viz'
import { cn, download, inr, longDate, toCsv } from '../../lib/utils'

type Period = 'all' | 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Yearly'

const PERIOD_TONE: Record<string, string> = {
  Daily: SERIES_HEX[0],
  Weekly: SERIES_HEX[1],
  Monthly: SERIES_HEX[3],
  Quarterly: SERIES_HEX[2],
  Yearly: SERIES_HEX[5],
}

export default function Reports() {
  const { push } = useToast()
  const [period, setPeriod] = useState<Period>('all')
  const [preview, setPreview] = useState<(typeof reportTemplates)[number] | null>(null)
  const [generating, setGenerating] = useState<string | null>(null)

  const visible = reportTemplates.filter((r) => period === 'all' || r.period === period)

  const generate = (id: string, name: string, format: 'pdf' | 'excel') => {
    setGenerating(id)
    setTimeout(() => {
      setGenerating(null)
      if (format === 'excel') {
        download(`${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`, buildCsv(name), 'text/csv')
      }
      push({
        tone: 'success',
        title: `${name} ready`,
        body:
          format === 'pdf'
            ? 'PDF generated. In the deployed build this opens the print dialog.'
            : 'Spreadsheet downloaded as CSV.',
      })
    }, 1100)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports"
        subtitle="Ready-made reporting for the returns you actually file and the reviews you actually run — daily takings through to the annual statement."
      />

      {/* GST callout */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 rounded-3xl border border-brand-100 bg-brand-50/50 p-5 sm:flex-row sm:items-center"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm">
          <FileText className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <Badge tone="brand">{gstSummary.status}</Badge>
          <p className="mt-2 text-[14.5px] font-semibold leading-snug text-ink">
            GSTR-1 and GSTR-3B for {gstSummary.period} are ready to file
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-muted text-pretty">
            Net payable {inr(gstSummary.netPayable)} after {inr(gstSummary.inputCredit)} of input
            credit. Due {longDate(gstSummary.dueDate)}.
          </p>
        </div>
        <Button
          className="shrink-0"
          onClick={() => generate('gst', 'GST Filing Pack', 'excel')}
          loading={generating === 'gst'}
        >
          Download filing pack
        </Button>
      </motion.div>

      <Card>
        <CardHeader title="Report library" subtitle="Every report reads from live data at the moment you generate it" />
        <div className="px-5 sm:px-6">
          <Tabs
            value={period}
            onChange={setPeriod}
            tabs={[
              { value: 'all', label: 'All', count: reportTemplates.length },
              { value: 'Daily', label: 'Daily', count: reportTemplates.filter((r) => r.period === 'Daily').length },
              { value: 'Weekly', label: 'Weekly', count: reportTemplates.filter((r) => r.period === 'Weekly').length },
              { value: 'Monthly', label: 'Monthly', count: reportTemplates.filter((r) => r.period === 'Monthly').length },
              { value: 'Quarterly', label: 'Quarterly', count: reportTemplates.filter((r) => r.period === 'Quarterly').length },
              { value: 'Yearly', label: 'Yearly', count: reportTemplates.filter((r) => r.period === 'Yearly').length },
            ]}
          />
        </div>
        <CardBody className="pt-4">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (i % 3) * 0.06, duration: 0.4 }}
                className="flex flex-col rounded-2xl border border-line bg-white p-5 transition-[border-color,box-shadow] duration-200 hover:border-brand-200 hover:shadow-card"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white"
                    style={{ background: PERIOD_TONE[r.period] }}
                  >
                    <FileText className="h-4 w-4" aria-hidden />
                  </span>
                  <Badge tone="neutral">{r.period}</Badge>
                </div>

                <h3 className="mt-3.5 text-[14.5px] font-semibold tracking-[-0.01em] text-ink">{r.name}</h3>
                <p className="mt-1.5 flex-1 text-[12.5px] leading-relaxed text-ink-muted text-pretty">
                  {r.description}
                </p>

                <p className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] text-ink-soft">
                  <Clock className="h-3 w-3" aria-hidden />
                  {r.pages} pages · last run {longDate(r.lastRun)}
                </p>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-line-soft pt-3.5">
                  <Button size="sm" variant="outline" onClick={() => setPreview(r)}>
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<FileText className="h-3.5 w-3.5" />}
                    loading={generating === `${r.id}-pdf`}
                    onClick={() => generate(`${r.id}-pdf`, r.name, 'pdf')}
                  >
                    PDF
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<FileSpreadsheet className="h-3.5 w-3.5" />}
                    loading={generating === `${r.id}-xls`}
                    onClick={() => generate(`${r.id}-xls`, r.name, 'excel')}
                  >
                    Excel
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Scheduled delivery"
          subtitle="Reports that arrive without you asking"
          icon={<Calendar className="h-4 w-4" />}
        />
        <CardBody className="pt-0">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { name: 'Daily Sales Summary', when: 'Every day at 10:00 PM', to: 'WhatsApp' },
              { name: 'Weekly Performance Review', when: 'Mondays at 7:00 AM', to: 'Email' },
              { name: 'Monthly P&L Statement', when: '1st of each month', to: 'Email + WhatsApp' },
            ].map((s) => (
              <div key={s.name} className="rounded-2xl border border-line bg-canvas/60 p-4">
                <p className="text-[13px] font-semibold text-ink">{s.name}</p>
                <p className="mt-1 text-[11.5px] text-ink-soft">{s.when}</p>
                <p className="mt-2 inline-flex rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
                  {s.to}
                </p>
              </div>
            ))}
          </div>
          <Select
            className="mt-4 sm:max-w-xs"
            label="Add a schedule"
            options={reportTemplates.map((r) => ({ value: r.id, label: r.name }))}
          />
        </CardBody>
      </Card>

      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview?.name ?? ''}
        description={preview ? `${preview.period} · ${preview.pages} pages · generated from live data` : ''}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPreview(null)}>
              Close
            </Button>
            <Button
              variant="outline"
              icon={<FileSpreadsheet className="h-4 w-4" />}
              onClick={() => {
                if (preview) generate(`${preview.id}-xls`, preview.name, 'excel')
                setPreview(null)
              }}
            >
              Excel
            </Button>
            <Button
              icon={<FileText className="h-4 w-4" />}
              onClick={() => {
                if (preview) generate(`${preview.id}-pdf`, preview.name, 'pdf')
                setPreview(null)
              }}
            >
              Download PDF
            </Button>
          </>
        }
      >
        {preview ? <ReportPreview name={preview.name} /> : null}
      </Modal>
    </div>
  )
}

function ReportPreview({ name }: { name: string }) {
  const latest = monthlyHistory[monthlyHistory.length - 1]!
  const prev = monthlyHistory[monthlyHistory.length - 2]!

  return (
    <div className="rounded-2xl border border-line bg-white p-6">
      <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="text-[15px] font-bold tracking-[-0.015em] text-ink">Ravi Provision Stores</p>
          <p className="mt-1 text-[11.5px] text-ink-muted">Coimbatore, Tamil Nadu · GSTIN 33AABCR1429P1ZK</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-ink-soft">{name}</p>
          <p className="mt-1 text-[11.5px] text-ink-muted num">Period ending 7 Aug 2026</p>
        </div>
      </div>

      <div className="grid gap-4 py-5 sm:grid-cols-4">
        {[
          { label: 'Revenue', value: inr(latest.revenue), change: ((latest.revenue - prev.revenue) / prev.revenue) * 100 },
          { label: 'Expenses', value: inr(latest.expenses), change: ((latest.expenses - prev.expenses) / prev.expenses) * 100 },
          { label: 'Net profit', value: inr(latest.profit), change: ((latest.profit - prev.profit) / prev.profit) * 100 },
          { label: 'Orders', value: latest.orders.toLocaleString('en-IN'), change: ((latest.orders - prev.orders) / prev.orders) * 100 },
        ].map((s) => (
          <div key={s.label}>
            <p className="text-[11px] text-ink-soft">{s.label}</p>
            <p className="mt-1 text-[17px] font-bold tracking-[-0.02em] text-ink num">{s.value}</p>
            <p
              className="mt-0.5 text-[11px] font-semibold num"
              style={{ color: s.change >= 0 ? 'var(--success-text)' : '#D03B3B' }}
            >
              {s.change >= 0 ? '+' : ''}
              {s.change.toFixed(1)}% vs prior period
            </p>
          </div>
        ))}
      </div>

      <div className="border-t border-line pt-4">
        <SectionLabel>Summary table</SectionLabel>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-left">
            <caption className="sr-only">{name} summary</caption>
            <thead>
              <tr className="border-b border-line-soft">
                {['Month', 'Revenue', 'Expenses', 'Profit', 'Margin'].map((h, i) => (
                  <th
                    key={h}
                    className={cn(
                      'py-2 text-[10.5px] font-semibold uppercase tracking-[0.055em] text-ink-soft',
                      i > 0 && 'text-right',
                    )}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthlyHistory.slice(-6).map((m) => (
                <tr key={m.month} className="border-b border-line-soft last:border-0">
                  <td className="py-2 text-[12px] font-medium text-ink">{m.month}</td>
                  <td className="py-2 text-right text-[12px] text-ink-muted num">{inr(m.revenue)}</td>
                  <td className="py-2 text-right text-[12px] text-ink-muted num">{inr(m.expenses)}</td>
                  <td className="py-2 text-right text-[12px] font-semibold text-ink num">{inr(m.profit)}</td>
                  <td className="py-2 text-right text-[12px] text-ink-muted num">
                    {((m.profit / m.revenue) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-5 border-t border-line-soft pt-3 text-[10.5px] leading-relaxed text-ink-soft">
        Generated 7 August 2026. Figures are drawn from recorded transactions and
        have not been independently audited.
      </p>
    </div>
  )
}

/* Builds a genuinely useful CSV per report rather than a stub file. */
function buildCsv(name: string) {
  if (name.includes('GST')) {
    return toCsv(
      invoices.map((i) => ({
        Invoice: i.id,
        Date: i.date,
        Customer: i.customerName,
        'Taxable value': Math.round(invoiceSubtotal(i)),
        GST: Math.round(invoiceGst(i)),
        Total: invoiceTotal(i),
      })),
    )
  }
  if (name.includes('Receivables')) {
    return toCsv(
      customers
        .filter((c) => c.creditLimit > 0)
        .map((c) => ({
          Customer: c.name,
          Segment: c.segment,
          'Credit limit': c.creditLimit,
          Outstanding: c.outstanding,
          'Days overdue': c.overdueDays,
          Risk: c.risk,
        })),
    )
  }
  if (name.includes('Inventory')) {
    return toCsv(
      products.map((p) => ({
        SKU: p.id,
        Product: p.name,
        Category: p.category,
        Stock: p.stock,
        'Reorder point': p.reorderPoint,
        'Cost price': p.costPrice,
        'Stock value': p.stock * p.costPrice,
      })),
    )
  }
  return toCsv(
    monthlyHistory.map((m) => ({
      Month: m.month,
      Revenue: m.revenue,
      Expenses: m.expenses,
      Profit: m.profit,
      Orders: m.orders,
      'Margin %': ((m.profit / m.revenue) * 100).toFixed(1),
    })),
  )
}
