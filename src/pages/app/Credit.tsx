import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, MessageCircle, Phone, Plus, Search, Send, Users } from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, SeverityBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Avatar } from '../../components/ui/Avatar'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { Tabs } from '../../components/ui/Tabs'
import { useToast } from '../../components/ui/useToast'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { BarSeriesChart, Meter, TrendChart } from '../../components/charts/Charts'
import { CellStack, DataTable, type Column } from '../../components/ui/DataTable'
import { Drawer, Modal } from '../../components/ui/Modal'
import { Input, Textarea } from '../../components/ui/FormControls'
import { ageingBuckets, collectionHistory, creditSummary, customers, paymentHistory } from '../../data/people'
import { invoices, invoiceBalance } from '../../data/transactions'
import { SERIES_HEX, STATUS_HEX } from '../../lib/viz'
import { cn, inr, inrCompact, longDate } from '../../lib/utils'
import type { Customer } from '../../data/types'

type Filter = 'all' | 'overdue' | 'watch' | 'clear'

const RISK_TONE = { low: 'good', medium: 'warning', high: 'critical' } as const

export default function Credit() {
  const { push } = useToast()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Customer | null>(null)
  const [reminderFor, setReminderFor] = useState<Customer | null>(null)
  const [reminded, setReminded] = useState<string[]>([])

  const creditCustomers = customers.filter((c) => c.creditLimit > 0)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return creditCustomers.filter((c) => {
      const filterOk =
        filter === 'all' ||
        (filter === 'overdue' && c.overdueDays >= 30) ||
        (filter === 'watch' && c.overdueDays > 0 && c.overdueDays < 30) ||
        (filter === 'clear' && c.overdueDays === 0)
      const qOk = !q || c.name.toLowerCase().includes(q) || c.area.toLowerCase().includes(q)
      return filterOk && qOk
    })
  }, [creditCustomers, filter, query])

  const ageingRows = ageingBuckets.map((b) => ({ bucket: b.bucket, amount: b.amount }))
  const priorityAccounts = creditCustomers
    .filter((c) => c.overdueDays >= 20)
    .sort((a, b) => b.outstanding - a.outstanding)

  const columns: Column<Customer>[] = [
    {
      key: 'name',
      header: 'Customer',
      render: (c) => (
        <CellStack primary={c.name} secondary={`${c.segment} · ${c.area}`} leading={<Avatar name={c.name} size="sm" />} />
      ),
    },
    {
      key: 'limit',
      header: 'Limit used',
      hideBelow: 'md',
      render: (c) => (
        <div className="flex flex-col gap-1">
          <span className="text-[12px] text-ink-muted num">
            {inrCompact(c.outstanding)} / {inrCompact(c.creditLimit)}
          </span>
          <div className="w-24">
            <Meter
              value={(c.outstanding / c.creditLimit) * 100}
              tone={c.outstanding / c.creditLimit > 0.75 ? 'critical' : c.outstanding / c.creditLimit > 0.5 ? 'warning' : 'brand'}
              height={4}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'overdue',
      header: 'Days overdue',
      hideBelow: 'sm',
      numeric: true,
      render: (c) => (
        <span
          className="font-semibold"
          style={{ color: c.overdueDays >= 30 ? STATUS_HEX.critical : c.overdueDays > 0 ? STATUS_HEX.warning : 'var(--success-text)' }}
        >
          {c.overdueDays === 0 ? 'Current' : `${c.overdueDays}d`}
        </span>
      ),
    },
    {
      key: 'lastPayment',
      header: 'Last payment',
      hideBelow: 'lg',
      render: (c) => <span className="text-ink-muted">{longDate(c.lastPayment)}</span>,
    },
    {
      key: 'risk',
      header: 'Risk',
      render: (c) => <SeverityBadge severity={RISK_TONE[c.risk]} label={c.risk} />,
    },
    {
      key: 'outstanding',
      header: 'Outstanding',
      numeric: true,
      render: (c) => <span className="font-semibold">{inr(c.outstanding)}</span>,
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Credit"
        subtitle="Your receivables book with ageing, concentration and collection priority. Credit given is cash you have already spent — this is where the September pinch is won or lost."
        actions={
          <>
            <Button
              variant="outline"
              icon={<Send className="h-4 w-4" />}
              onClick={() =>
                push({
                  tone: 'success',
                  title: 'Collection drive started',
                  body: `Day-30 reminders queued for ${priorityAccounts.length} accounts holding ${inr(priorityAccounts.reduce((a, c) => a + c.outstanding, 0))}.`,
                })
              }
            >
              Run collection drive
            </Button>
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => push({ tone: 'info', title: 'Add credit customer', body: 'Set a limit and terms; FinPulse suggests a limit from payment history.' })}>
              Add customer
            </Button>
          </>
        }
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Total outstanding"
            value={creditSummary.totalOutstanding}
            format={inr}
            accent={SERIES_HEX[2]}
            icon={<Users className="h-4 w-4" />}
            footer={`Across ${creditSummary.activeAccounts} credit accounts`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Past 30 days"
            value={creditSummary.overdue30Plus}
            format={inr}
            accent={STATUS_HEX.critical}
            icon={<AlertTriangle className="h-4 w-4" />}
            footer={`${((creditSummary.overdue30Plus / creditSummary.totalOutstanding) * 100).toFixed(0)}% of the book`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Average collection period"
            value={creditSummary.avgCollectionDays}
            format={(n) => `${Math.round(n)} days`}
            delta={9.1}
            deltaPeriod="vs target"
            deltaInvert
            accent={STATUS_HEX.warning}
            footer={`Target is ${creditSummary.targetCollectionDays} days`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Collected this month"
            value={creditSummary.collectedThisMonth}
            format={inr}
            accent={STATUS_HEX.good}
            footer={`${inr(creditSummary.writtenOffYtd)} written off year to date`}
          />
        </MetricGridItem>
      </MetricGrid>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-[#F7CFCF] bg-[#FDECEC]/60 p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <SeverityBadge severity="serious" label="Concentration risk" />
            <p className="mt-2 text-[15px] font-semibold leading-snug text-ink">
              Four accounts hold 71% of your credit exposure
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-muted text-pretty">
              Clearing these before 12 September recovers ₹1.18L — enough on its own to lift the
              September cash trough back above the operating floor.
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[22px] font-bold tracking-[-0.03em] num" style={{ color: STATUS_HEX.critical }}>
              {inrCompact(priorityAccounts.reduce((a, c) => a + c.outstanding, 0))}
            </p>
            <p className="text-[11px] text-ink-soft">recoverable</p>
          </div>
        </div>

        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {priorityAccounts.map((c, i) => (
            <motion.li
              key={c.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06, duration: 0.35 }}
              className="flex items-center gap-3 rounded-2xl border border-white bg-white p-3.5"
            >
              <Avatar name={c.name} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-ink">{c.name}</span>
                <span className="block text-[11.5px] text-ink-soft num">
                  {c.overdueDays} days overdue · last paid {longDate(c.lastPayment)}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-[13.5px] font-bold text-ink num">{inr(c.outstanding)}</span>
                <button
                  onClick={() => setReminderFor(c)}
                  disabled={reminded.includes(c.id)}
                  className="text-[11.5px] font-semibold text-brand-600 hover:text-brand-700 disabled:text-ink-faint"
                >
                  {reminded.includes(c.id) ? 'Reminded' : 'Send reminder'}
                </button>
              </span>
            </motion.li>
          ))}
        </ul>
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartFrame
          title="Receivables ageing"
          subtitle="How long money has been outstanding"
          labelKey="bucket"
          labelHeader="Ageing bucket"
          rows={ageingRows}
          series={[{ key: 'amount', label: 'Outstanding', color: SERIES_HEX[2], format: inr }]}
          footnote="Anything past 45 days has historically taken a further 3 weeks to collect. The 46–60 bucket is a single account: Meenakshi Catering."
        >
          <BarSeriesChart
            data={ageingRows}
            labelKey="bucket"
            height={260}
            series={[{ key: 'amount', label: 'Outstanding', color: SERIES_HEX[2], format: inr }]}
          />
        </ChartFrame>

        <ChartFrame
          title="Billed against collected"
          subtitle="Six months. The widening gap since June is the ageing problem."
          labelKey="month"
          labelHeader="Month"
          rows={collectionHistory}
          series={[
            { key: 'billed', label: 'Billed on credit', color: SERIES_HEX[0], format: inr },
            { key: 'collected', label: 'Collected', color: SERIES_HEX[5], format: inr },
          ]}
        >
          <TrendChart
            data={collectionHistory}
            labelKey="month"
            height={260}
            series={[
              { key: 'billed', label: 'Billed on credit', color: SERIES_HEX[0], format: inr },
              { key: 'collected', label: 'Collected', color: SERIES_HEX[5], format: inr },
            ]}
          />
        </ChartFrame>
      </div>

      <Card>
        <CardHeader title="Credit accounts" subtitle="Select a customer for payment history and open invoices" />
        <div className="flex flex-col gap-3 px-5 sm:px-6">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            icon={<Search className="h-4 w-4" />}
            placeholder="Search customer or area…"
            aria-label="Search customers"
          />
          <Tabs
            value={filter}
            onChange={setFilter}
            tabs={[
              { value: 'all', label: 'All', count: creditCustomers.length },
              { value: 'overdue', label: 'Overdue 30+', count: creditCustomers.filter((c) => c.overdueDays >= 30).length },
              { value: 'watch', label: 'Watch', count: creditCustomers.filter((c) => c.overdueDays > 0 && c.overdueDays < 30).length },
              { value: 'clear', label: 'Current', count: creditCustomers.filter((c) => c.overdueDays === 0).length },
            ]}
          />
        </div>
        <CardBody className="px-0 pt-3 sm:px-0">
          <DataTable
            columns={columns}
            rows={filtered}
            rowKey={(c) => c.id}
            onRowClick={setSelected}
            caption="Credit accounts"
            empty={
              <EmptyState
                icon={<Users className="h-6 w-6" />}
                title="No accounts match"
                description="Adjust the filter or clear the search to see every credit account."
              />
            }
          />
        </CardBody>
      </Card>

      <Drawer open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name ?? ''}>
        {selected ? (
          <div className="p-5">
            <div className="flex items-center gap-3">
              <Avatar name={selected.name} size="lg" />
              <div className="min-w-0">
                <p className="text-[15px] font-semibold text-ink">{selected.name}</p>
                <p className="text-[12.5px] text-ink-soft num">{selected.phone}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Badge tone="neutral">{selected.segment}</Badge>
                  <SeverityBadge severity={RISK_TONE[selected.risk]} label={`${selected.risk} risk`} />
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                { label: 'Outstanding', value: inr(selected.outstanding), tone: STATUS_HEX.critical },
                { label: 'Credit limit', value: inr(selected.creditLimit) },
                { label: 'Lifetime value', value: inrCompact(selected.lifetimeValue) },
                { label: 'Average ticket', value: inr(selected.avgTicket) },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-line bg-canvas/60 p-3.5">
                  <p className="text-[11px] text-ink-soft">{s.label}</p>
                  <p className="mt-1 text-[16px] font-bold num" style={{ color: s.tone ?? '#0B0B14' }}>
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <div className="flex items-baseline justify-between gap-3">
                <SectionLabel>Credit utilisation</SectionLabel>
                <span className="text-[12.5px] font-semibold text-ink num">
                  {((selected.outstanding / selected.creditLimit) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="mt-2">
                <Meter
                  value={(selected.outstanding / selected.creditLimit) * 100}
                  tone={selected.outstanding / selected.creditLimit > 0.75 ? 'critical' : 'brand'}
                  height={8}
                />
              </div>
              <p className="mt-2 text-[11.5px] text-ink-soft">
                {inr(selected.creditLimit - selected.outstanding)} of headroom remaining
              </p>
            </div>

            <div className="mt-5">
              <SectionLabel>Open invoices</SectionLabel>
              <ul className="mt-2 space-y-2">
                {invoices
                  .filter((i) => i.customerId === selected.id && invoiceBalance(i) > 0)
                  .map((i) => (
                    <li key={i.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-3.5 py-2.5">
                      <span className="min-w-0">
                        <span className="block text-[12.5px] font-medium text-ink">{i.id}</span>
                        <span className="block text-[11px] text-ink-soft">Due {longDate(i.dueDate)}</span>
                      </span>
                      <span className="shrink-0 text-[13px] font-semibold text-ink num">
                        {inr(invoiceBalance(i))}
                      </span>
                    </li>
                  ))}
                {invoices.filter((i) => i.customerId === selected.id && invoiceBalance(i) > 0).length === 0 ? (
                  <li className="text-[12.5px] text-ink-soft">No open invoices — the account is settled.</li>
                ) : null}
              </ul>
            </div>

            <div className="mt-5">
              <SectionLabel>Payment history</SectionLabel>
              <ul className="mt-2 space-y-2">
                {(paymentHistory[selected.id] ?? []).map((p, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 py-2">
                    <span className="min-w-0">
                      <span className="block text-[12.5px] text-ink">{longDate(p.date)}</span>
                      <span className="block text-[11px] text-ink-soft">{p.mode}</span>
                    </span>
                    <span className="shrink-0 text-[13px] font-semibold num" style={{ color: 'var(--success-text)' }}>
                      +{inr(p.amount)}
                    </span>
                  </li>
                ))}
                {(paymentHistory[selected.id] ?? []).length === 0 ? (
                  <li className="text-[12.5px] text-ink-soft">No recorded payments in the last 90 days.</li>
                ) : null}
              </ul>
            </div>

            <div
              className={cn(
                'mt-5 rounded-2xl border p-4',
                selected.overdueDays >= 30 ? 'border-[#F7CFCF] bg-[#FDECEC]/60' : 'border-grow-200 bg-grow-50/60',
              )}
            >
              <p className="text-[12.5px] font-semibold text-ink">
                {selected.overdueDays >= 30 ? 'What the model recommends' : 'Account in good standing'}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-muted text-pretty">
                {selected.overdueDays >= 30
                  ? `The payment cycle has stretched to ${selected.overdueDays} days. Freeze new credit until the balance drops below ${inr(Math.round(selected.creditLimit * 0.4))}, and offer an instalment plan rather than pressing for the full amount.`
                  : `Payments arrive on schedule and utilisation is at ${((selected.outstanding / selected.creditLimit) * 100).toFixed(0)}%. This account can support a higher limit if they ask.`}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5 border-t border-line pt-5">
              <Button icon={<MessageCircle className="h-4 w-4" />} onClick={() => setReminderFor(selected)}>
                Send reminder
              </Button>
              <Button variant="outline" icon={<Phone className="h-4 w-4" />} onClick={() => setSelected(null)}>
                Call
              </Button>
            </div>
          </div>
        ) : null}
      </Drawer>

      <Modal
        open={Boolean(reminderFor)}
        onClose={() => setReminderFor(null)}
        title="Send a payment reminder"
        description={reminderFor ? `To ${reminderFor.name} at ${reminderFor.phone} via WhatsApp.` : ''}
        footer={
          <>
            <Button variant="ghost" onClick={() => setReminderFor(null)}>
              Cancel
            </Button>
            <Button
              icon={<Send className="h-4 w-4" />}
              onClick={() => {
                if (reminderFor) {
                  setReminded((r) => [...r, reminderFor.id])
                  push({ tone: 'success', title: 'Reminder sent', body: `${reminderFor.name} notified about ${inr(reminderFor.outstanding)}.` })
                }
                setReminderFor(null)
              }}
            >
              Send on WhatsApp
            </Button>
          </>
        }
      >
        {reminderFor ? (
          <div className="space-y-4">
            <Textarea
              label="Message"
              defaultValue={`வணக்கம் ${reminderFor.name}, this is Ravi from Ravi Grocery Store. Your outstanding balance is ${inr(reminderFor.outstanding)}, pending since ${longDate(reminderFor.lastPayment)}. Could you settle it this week? UPI: ravigrocery@upi. Thank you.`}
              rows={5}
            />
            <div className="rounded-2xl border border-brand-100 bg-brand-50/50 p-4">
              <p className="text-[12.5px] font-semibold text-ink">Why this message works</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted text-pretty">
                Reminders that open in the customer's language, name the exact amount and include a
                payment handle were 2.4× more likely to be settled within a week across the pilot
                cohort. Avoid a deadline on the first reminder — it reads as a threat and delays
                payment.
              </p>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
