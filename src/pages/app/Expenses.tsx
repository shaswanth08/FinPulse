import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Paperclip, Plus, Repeat, Search, Upload, Wallet } from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, Dot } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { BarSeriesChart, DonutChart, Meter } from '../../components/charts/Charts'
import { CellStack, DataTable, type Column } from '../../components/ui/DataTable'
import { Modal } from '../../components/ui/Modal'
import { Input, SegmentedControl, Select, Textarea } from '../../components/ui/FormControls'
import { expenseByCategory, expenses, recurringExpenses } from '../../data/transactions'
import { monthlyHistory } from '../../data/business'
import { SERIES_HEX, STATUS_HEX } from '../../lib/viz'
import { cn, inr, inrCompact, longDate } from '../../lib/utils'
import type { Expense, ExpenseCategory } from '../../data/types'

const CATEGORIES: ExpenseCategory[] = [
  'Stock Purchase',
  'Rent',
  'Salaries',
  'Electricity',
  'Transport',
  'Packaging',
  'Loan EMI',
  'Marketing',
  'Maintenance',
  'Licenses & Fees',
]

type Scope = 'all' | 'recurring' | 'one-off'

export default function Expenses() {
  const { push } = useToast()
  const [scope, setScope] = useState<Scope>('all')
  const [category, setCategory] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return expenses.filter((e) => {
      const scopeOk = scope === 'all' || (scope === 'recurring' ? e.recurring : !e.recurring)
      const catOk = category === 'all' || e.category === category
      const queryOk = !q || e.vendor.toLowerCase().includes(q) || e.note.toLowerCase().includes(q)
      return scopeOk && catOk && queryOk
    })
  }, [scope, category, query])

  const monthTotal = expenseByCategory.reduce((a, c) => a + c.value, 0)
  const budgetTotal = expenseByCategory.reduce((a, c) => a + c.budget, 0)
  const overBudget = expenseByCategory.filter((c) => c.value > c.budget)
  const recurringTotal = recurringExpenses.reduce((a, r) => a + r.amount, 0)

  const donutData = expenseByCategory
    .slice()
    .sort((a, b) => b.value - a.value)
    .slice(0, 6)
    .map((c, i) => ({ name: c.name, value: c.value, color: SERIES_HEX[i]! }))

  const monthlyExpenseRows = monthlyHistory.slice(-6).map((m) => ({
    month: m.month,
    expenses: m.expenses,
    revenue: m.revenue,
  }))

  const columns: Column<Expense>[] = [
    {
      key: 'vendor',
      header: 'Vendor',
      render: (r) => (
        <CellStack
          primary={r.vendor}
          secondary={r.note}
          leading={
            r.recurring ? (
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Repeat className="h-3.5 w-3.5" aria-hidden />
              </span>
            ) : (
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-black/[0.04] text-ink-soft">
                <Wallet className="h-3.5 w-3.5" aria-hidden />
              </span>
            )
          }
        />
      ),
    },
    {
      key: 'category',
      header: 'Category',
      hideBelow: 'sm',
      render: (r) => <Badge tone="neutral">{r.category}</Badge>,
    },
    {
      key: 'date',
      header: 'Date',
      hideBelow: 'md',
      render: (r) => <span className="text-ink-muted">{longDate(r.date)}</span>,
    },
    {
      key: 'mode',
      header: 'Mode',
      hideBelow: 'lg',
      render: (r) => <span className="text-ink-muted">{r.mode}</span>,
    },
    {
      key: 'bill',
      header: 'Bill',
      hideBelow: 'lg',
      render: (r) =>
        r.billAttached ? (
          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-brand-600">
            <Paperclip className="h-3 w-3" aria-hidden />
            Attached
          </span>
        ) : (
          <span className="text-[12px] text-ink-faint">—</span>
        ),
    },
    {
      key: 'amount',
      header: 'Amount',
      numeric: true,
      render: (r) => <span className="font-semibold">{inr(r.amount)}</span>,
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Expense Management"
        subtitle="Every cost by category, with recurring commitments separated from one-off spend and each line matched to its budget."
        actions={
          <>
            <Button
              variant="outline"
              icon={<Upload className="h-4 w-4" />}
              onClick={() => push({ tone: 'info', title: 'Bill scanner ready', body: 'Photograph a bill and FinPulse extracts vendor, amount and GST automatically.' })}
            >
              Upload bill
            </Button>
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
              Log expense
            </Button>
          </>
        }
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Expenses this month"
            value={monthTotal}
            format={inr}
            delta={-3.4}
            deltaPeriod="vs last month"
            deltaInvert
            accent={SERIES_HEX[1]}
            footer={`${Math.round((monthTotal / budgetTotal) * 100)}% of the ${inrCompact(budgetTotal)} budget`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Recurring commitments"
            value={recurringTotal}
            format={inr}
            accent={SERIES_HEX[3]}
            icon={<Repeat className="h-4 w-4" />}
            footer={`${recurringExpenses.length} standing items every month`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Stock purchase share"
            value={(expenseByCategory[0]!.value / monthTotal) * 100}
            format={(n) => `${n.toFixed(1)}%`}
            accent={SERIES_HEX[0]}
            footer={`${inrCompact(expenseByCategory[0]!.value)} of ${inrCompact(monthTotal)}`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Categories over budget"
            value={overBudget.length}
            format={(n) => String(Math.round(n))}
            accent={STATUS_HEX.warning}
            footer={overBudget.map((c) => c.name).join(', ') || 'All within budget'}
          />
        </MetricGridItem>
      </MetricGrid>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Where the money goes" subtitle="Top six categories this month" />
          <CardBody className="pt-0">
            <DonutChart data={donutData} centerValue={inrCompact(monthTotal)} centerLabel="total spend" />
            <ul className="mt-3 space-y-2">
              {donutData.map((d) => (
                <li key={d.name} className="flex items-center gap-2.5">
                  <Dot color={d.color} />
                  <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-muted">{d.name}</span>
                  <span className="shrink-0 text-[12.5px] font-semibold text-ink num">{inrCompact(d.value)}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <ChartFrame
          className="lg:col-span-2"
          title="Revenue against expenses"
          subtitle="Six months. The gap is your gross cash generation."
          labelKey="month"
          labelHeader="Month"
          rows={monthlyExpenseRows}
          series={[
            { key: 'revenue', label: 'Revenue', color: SERIES_HEX[0], format: inr },
            { key: 'expenses', label: 'Expenses', color: SERIES_HEX[1], format: inr },
          ]}
        >
          <BarSeriesChart
            data={monthlyExpenseRows}
            labelKey="month"
            height={300}
            series={[
              { key: 'revenue', label: 'Revenue', color: SERIES_HEX[0], format: inr },
              { key: 'expenses', label: 'Expenses', color: SERIES_HEX[1], format: inr },
            ]}
          />
        </ChartFrame>
      </div>

      <Card>
        <CardHeader title="Budget tracking" subtitle="Actual spend against the monthly allowance for each category" />
        <CardBody className="pt-0">
          <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {expenseByCategory.map((c, i) => {
              const pct = (c.value / c.budget) * 100
              const over = c.value > c.budget
              return (
                <motion.div
                  key={c.name}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.035, duration: 0.35 }}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[12.5px] font-medium text-ink">{c.name}</span>
                    <span className="text-[12px] num">
                      <span className="font-semibold text-ink">{inrCompact(c.value)}</span>
                      <span className="text-ink-soft"> / {inrCompact(c.budget)}</span>
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <Meter
                      value={Math.min(100, pct)}
                      tone={over ? 'critical' : pct > 90 ? 'warning' : 'brand'}
                      height={6}
                    />
                  </div>
                  {over ? (
                    <p className="mt-1 text-[11px] font-medium" style={{ color: STATUS_HEX.critical }}>
                      {inr(c.value - c.budget)} over budget
                    </p>
                  ) : null}
                </motion.div>
              )
            })}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Recurring expenses"
          subtitle="Standing commitments the forecast treats as fixed outflow"
          icon={<Repeat className="h-4 w-4" />}
        />
        <CardBody className="pt-0">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recurringExpenses.map((r) => (
              <div key={r.name} className="rounded-2xl border border-line bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-ink">{r.name}</p>
                    <p className="mt-0.5 truncate text-[11.5px] text-ink-soft">{r.vendor}</p>
                  </div>
                  <Badge tone="neutral">{r.day === 0 ? 'Daily' : `${r.day}th`}</Badge>
                </div>
                <p className="mt-3 text-[17px] font-bold tracking-[-0.02em] text-ink num">{inr(r.amount)}</p>
                <p className="mt-0.5 text-[11px] text-ink-soft">{r.category}</p>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Expense ledger" subtitle="Every recorded cost, newest first" />
        <div className="flex flex-col gap-3 px-5 sm:flex-row sm:items-end sm:px-6">
          <Input
            className="flex-1"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            icon={<Search className="h-4 w-4" />}
            placeholder="Search vendor or note…"
            aria-label="Search expenses"
          />
          <Select
            className="sm:w-52"
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[{ value: 'all', label: 'All categories' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]}
          />
          <SegmentedControl
            ariaLabel="Expense type"
            value={scope}
            onChange={setScope}
            options={[
              { value: 'all', label: 'All' },
              { value: 'recurring', label: 'Recurring' },
              { value: 'one-off', label: 'One-off' },
            ]}
          />
        </div>
        <CardBody className="px-0 pt-4 sm:px-0">
          <DataTable
            columns={columns}
            rows={filtered}
            rowKey={(r) => r.id}
            caption="Expense ledger"
            empty={
              <EmptyState
                icon={<Wallet className="h-6 w-6" />}
                title="No expenses match"
                description="Clear the filters or log a new expense to see it here."
                action={<Button onClick={() => setAddOpen(true)}>Log expense</Button>}
              />
            }
          />
        </CardBody>
      </Card>

      <AddExpenseModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSave={(amount, vendor) => {
          setAddOpen(false)
          push({ tone: 'success', title: 'Expense logged', body: `${inr(amount)} to ${vendor} recorded and applied to the forecast.` })
        }}
      />
    </div>
  )
}

function AddExpenseModal({
  open,
  onClose,
  onSave,
}: {
  open: boolean
  onClose: () => void
  onSave: (amount: number, vendor: string) => void
}) {
  const [form, setForm] = useState({
    vendor: '',
    amount: '',
    category: 'Stock Purchase' as ExpenseCategory,
    mode: 'UPI',
    note: '',
    recurring: false,
  })

  const valid = form.vendor.trim() && Number(form.amount) > 0

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log an expense"
      description="Recorded costs flow into the budget tracker and the cash flow forecast immediately."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!valid} onClick={() => onSave(Number(form.amount), form.vendor)}>
            Save expense
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Vendor"
            value={form.vendor}
            onChange={(e) => setForm((f) => ({ ...f, vendor: e.target.value }))}
            placeholder="Annapoorna Wholesale"
            required
          />
          <Input
            label="Amount"
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            inputMode="numeric"
            suffix="₹"
            placeholder="0"
            hint={Number(form.amount) > 0 ? inr(Number(form.amount)) : undefined}
            required
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Category"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as ExpenseCategory }))}
            options={CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <Select
            label="Payment mode"
            value={form.mode}
            onChange={(e) => setForm((f) => ({ ...f, mode: e.target.value }))}
            options={['UPI', 'Cash', 'Bank Transfer', 'Card'].map((m) => ({ value: m, label: m }))}
          />
        </div>
        <Textarea
          label="Note"
          hint="Optional"
          value={form.note}
          onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
          rows={2}
          placeholder="What was this for?"
        />

        <button
          onClick={() => setForm((f) => ({ ...f, recurring: !f.recurring }))}
          className={cn(
            'flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-colors',
            form.recurring ? 'border-brand-300 bg-brand-50' : 'border-line bg-white hover:border-brand-200',
          )}
        >
          <Repeat className={cn('h-4 w-4 shrink-0', form.recurring ? 'text-brand-600' : 'text-ink-soft')} aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-ink">Mark as recurring</span>
            <span className="block text-[11.5px] text-ink-soft">
              Recurring costs are modelled as committed outflow in every forecast month
            </span>
          </span>
        </button>

        <div className="rounded-2xl border border-dashed border-line bg-canvas/60 p-5 text-center">
          <Upload className="mx-auto h-5 w-5 text-ink-soft" aria-hidden />
          <p className="mt-2 text-[12.5px] font-medium text-ink">Attach the bill</p>
          <p className="mt-0.5 text-[11.5px] text-ink-soft">
            Photograph it and FinPulse reads the vendor, amount and GST for you
          </p>
        </div>

        <div>
          <SectionLabel>Impact preview</SectionLabel>
          <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted text-pretty">
            {Number(form.amount) > 0
              ? `${inr(Number(form.amount))} reduces today's cash to ${inr(3_42_580 - Number(form.amount))}${form.recurring ? ` and adds ${inr(Number(form.amount))} to every forecast month.` : '.'}`
              : 'Enter an amount to see how it moves your cash position.'}
          </p>
        </div>
      </div>
    </Modal>
  )
}
