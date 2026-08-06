import { useState } from 'react'
import { motion } from 'framer-motion'
import { BadgeCheck, CalendarClock, Landmark, Percent, Plus, ShieldCheck } from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, SeverityBadge } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { BarSeriesChart, Meter, TrendChart } from '../../components/charts/Charts'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { amortisation, emiCalendar, loanSummary, loans, repaymentSchedule } from '../../data/finance'
import { SERIES_HEX, STATUS_HEX } from '../../lib/viz'
import { cn, inr, inrCompact, longDate } from '../../lib/utils'

export default function Loans() {
  const { push } = useToast()
  const [selectedId, setSelectedId] = useState(loans[0]!.id)
  const selected = loans.find((l) => l.id === selectedId)!

  const active = loans.filter((l) => l.status === 'active')
  const upcoming = emiCalendar.filter((e) => e.status === 'upcoming').sort((a, b) => a.date.localeCompare(b.date))

  const scheduleColumns: Column<(typeof repaymentSchedule)[number]>[] = [
    { key: 'month', header: 'Month', render: (r) => <span className="font-medium">{r.month}</span> },
    { key: 'emi', header: 'EMI', numeric: true, render: (r) => inr(r.emi) },
    { key: 'principal', header: 'Principal', numeric: true, hideBelow: 'sm', render: (r) => inr(r.principal) },
    { key: 'interest', header: 'Interest', numeric: true, hideBelow: 'sm', render: (r) => inr(r.interest) },
    {
      key: 'closing',
      header: 'Closing balance',
      numeric: true,
      hideBelow: 'md',
      render: (r) => <span className="font-semibold">{inr(r.closingOutstanding)}</span>,
    },
    {
      key: 'cover',
      header: 'Cash cover',
      numeric: true,
      render: (r) => (
        <span
          className="font-semibold"
          style={{ color: r.cashCover < 2 ? STATUS_HEX.critical : r.cashCover < 3 ? STATUS_HEX.warning : 'var(--success-text)' }}
        >
          {r.cashCover.toFixed(1)}×
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Loan Management"
        subtitle="Every borrowing with its EMI calendar, amortisation split and — the part that matters — the cash cover behind each upcoming payment."
        actions={
          <>
            <ButtonLink to="/app/simulator" variant="outline">
              Model a new loan
            </ButtonLink>
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => push({ tone: 'info', title: 'Add a loan', body: 'Capture lender, rate, EMI and tenure so the forecast models it as committed outflow.' })}>
              Add loan
            </Button>
          </>
        }
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Total outstanding"
            value={loanSummary.totalOutstanding}
            format={inr}
            accent={SERIES_HEX[3]}
            icon={<Landmark className="h-4 w-4" />}
            footer={`${active.length} active loans · 1 closed`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Monthly obligation"
            value={loanSummary.monthlyObligation}
            format={inr}
            accent={SERIES_HEX[0]}
            icon={<CalendarClock className="h-4 w-4" />}
            footer={`${loanSummary.emiToRevenueRatio}% of revenue · threshold ${loanSummary.safeThreshold}%`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Credit score"
            value={loanSummary.creditScore}
            format={(n) => String(Math.round(n))}
            delta={1.6}
            deltaPeriod="vs last quarter"
            accent={STATUS_HEX.good}
            icon={<BadgeCheck className="h-4 w-4" />}
            footer={`${loanSummary.creditScoreBand} — approval likely on a new facility`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Borrowing headroom"
            value={loanSummary.borrowingHeadroom}
            format={inr}
            accent={SERIES_HEX[5]}
            icon={<ShieldCheck className="h-4 w-4" />}
            footer="Before EMI-to-revenue crosses 8%"
          />
        </MetricGridItem>
      </MetricGrid>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 rounded-3xl border border-[#FBE7BC] bg-[#FFF6E2]/60 p-5 sm:flex-row sm:items-center"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-[#B87A00] shadow-sm">
          <CalendarClock className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <SeverityBadge severity="warning" label="Coverage watch" />
          <p className="mt-2 text-[14.5px] font-semibold leading-snug text-ink">
            September cash cover thins to 1.4× against a 3× comfort threshold
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-muted text-pretty">
            Both EMIs total {inr(loanSummary.monthlyObligation)} and fall nine days apart, inside the
            month where cash is already tightest. Ring-fence ₹40,000 from 28 August.
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[22px] font-bold tracking-[-0.03em] text-ink num">1.4×</p>
          <p className="text-[11px] text-ink-soft">Sep coverage</p>
        </div>
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader title="Your loans" subtitle="Select a loan for its full schedule" icon={<Landmark className="h-4 w-4" />} />
            <CardBody className="pt-0">
              <ul className="space-y-3">
                {loans.map((l, i) => {
                  const repaid = (l.paidMonths / l.tenureMonths) * 100
                  const isActive = l.id === selectedId
                  return (
                    <motion.li
                      key={l.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06, duration: 0.4 }}
                    >
                      <button
                        onClick={() => setSelectedId(l.id)}
                        className={cn(
                          'w-full rounded-2xl border p-4 text-left transition-colors duration-200',
                          isActive ? 'border-brand-300 bg-brand-50/50' : 'border-line bg-white hover:border-brand-200',
                          l.status === 'closed' && 'opacity-70',
                        )}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[14.5px] font-semibold tracking-[-0.01em] text-ink">{l.lender}</p>
                              {l.status === 'closed' ? (
                                <Badge tone="good">Closed</Badge>
                              ) : (
                                <Badge tone="brand">Active</Badge>
                              )}
                            </div>
                            <p className="mt-0.5 text-[12.5px] text-ink-soft">
                              {l.type} · {l.accountNo} · {l.collateral}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-[17px] font-bold tracking-[-0.02em] text-ink num">
                              {l.status === 'closed' ? 'Settled' : inr(l.outstanding)}
                            </p>
                            <p className="text-[11.5px] text-ink-soft num">
                              of {inr(l.principal)} borrowed
                            </p>
                          </div>
                        </div>

                        <div className="mt-3.5 grid grid-cols-3 gap-4">
                          <div>
                            <p className="text-[11px] text-ink-soft">EMI</p>
                            <p className="mt-0.5 text-[13.5px] font-semibold text-ink num">{inr(l.emi)}</p>
                          </div>
                          <div>
                            <p className="text-[11px] text-ink-soft">Interest rate</p>
                            <p className="mt-0.5 text-[13.5px] font-semibold text-ink num">{l.interestRate}%</p>
                          </div>
                          <div>
                            <p className="text-[11px] text-ink-soft">Next due</p>
                            <p className="mt-0.5 text-[13.5px] font-semibold text-ink num">
                              {l.nextDue === '—' ? '—' : longDate(l.nextDue)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-[11.5px] text-ink-soft num">
                              {l.paidMonths} of {l.tenureMonths} months repaid
                            </span>
                            <span className="text-[11.5px] font-semibold text-ink num">{repaid.toFixed(0)}%</span>
                          </div>
                          <div className="mt-1.5">
                            <Meter value={repaid} tone={l.status === 'closed' ? 'good' : 'brand'} height={5} />
                          </div>
                        </div>
                      </button>
                    </motion.li>
                  )
                })}
              </ul>
            </CardBody>
          </Card>

          <ChartFrame
            title={`${selected.lender} — principal against interest`}
            subtitle="How each EMI splits. Interest falls as the balance reduces."
            labelKey="month"
            labelHeader="Month"
            rows={amortisation}
            series={[
              { key: 'principal', label: 'Principal', color: SERIES_HEX[0], format: inr },
              { key: 'interest', label: 'Interest', color: SERIES_HEX[2], format: inr },
            ]}
            footnote={`Interest paid year to date is ${inr(loanSummary.interestPaidYtd)} against ${inr(loanSummary.principalPaidYtd)} of principal.`}
          >
            <BarSeriesChart
              data={amortisation}
              labelKey="month"
              height={270}
              stacked
              series={[
                { key: 'principal', label: 'Principal', color: SERIES_HEX[0], format: inr },
                { key: 'interest', label: 'Interest', color: SERIES_HEX[2], format: inr },
              ]}
            />
          </ChartFrame>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="EMI calendar" subtitle="Next payments due" icon={<CalendarClock className="h-4 w-4" />} />
            <CardBody className="pt-0">
              <ul className="space-y-2.5">
                {upcoming.map((e, i) => (
                  <motion.li
                    key={`${e.date}-${e.lender}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06, duration: 0.35 }}
                    className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5"
                  >
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                      <span className="text-[15px] font-bold leading-none num">
                        {new Date(e.date).getDate()}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-ink">{e.lender}</p>
                      <p className="text-[11.5px] text-ink-soft num">
                        {new Date(e.date).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                    <span className="shrink-0 text-[13.5px] font-bold text-ink num">{inr(e.amount)}</span>
                  </motion.li>
                ))}
              </ul>

              <div className="mt-4 border-t border-line-soft pt-3.5">
                <SectionLabel>Recently paid</SectionLabel>
                <ul className="mt-2 space-y-1.5">
                  {emiCalendar
                    .filter((e) => e.status === 'paid')
                    .map((e) => (
                      <li key={`${e.date}-${e.lender}`} className="flex items-center justify-between gap-3 text-[12px]">
                        <span className="min-w-0 truncate text-ink-muted">
                          {e.lender} · {longDate(e.date)}
                        </span>
                        <span className="shrink-0 font-medium num" style={{ color: 'var(--success-text)' }}>
                          {inr(e.amount)}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Debt health" icon={<Percent className="h-4 w-4" />} />
            <CardBody className="space-y-4 pt-0">
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[12.5px] text-ink-muted">EMI to revenue</span>
                  <span className="text-[13.5px] font-bold text-ink num">{loanSummary.emiToRevenueRatio}%</span>
                </div>
                <div className="mt-2">
                  <Meter
                    value={(loanSummary.emiToRevenueRatio / loanSummary.safeThreshold) * 100}
                    tone="good"
                    height={7}
                  />
                </div>
                <p className="mt-1.5 text-[11.5px] text-ink-soft">
                  Comfortably inside the {loanSummary.safeThreshold}% threshold
                </p>
              </div>

              <div className="border-t border-line-soft pt-3.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[12.5px] text-ink-muted">Interest paid YTD</span>
                  <span className="text-[13.5px] font-semibold text-ink num">{inr(loanSummary.interestPaidYtd)}</span>
                </div>
                <div className="mt-2.5 flex items-baseline justify-between gap-3">
                  <span className="text-[12.5px] text-ink-muted">Principal paid YTD</span>
                  <span className="text-[13.5px] font-semibold text-ink num">{inr(loanSummary.principalPaidYtd)}</span>
                </div>
              </div>

              <div className="rounded-2xl border border-brand-100 bg-brand-50/50 p-4">
                <p className="text-[12.5px] font-semibold text-ink">You can afford ₹4.2L more</p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-muted text-pretty">
                  At a 748 credit score with a 2.6% EMI ratio, a further ₹4.2L keeps you inside the 8%
                  threshold. Start it in October rather than September to avoid deepening the trough.
                </p>
                <ButtonLink to="/app/simulator" size="sm" className="mt-3">
                  Model it
                </ButtonLink>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader
            title="Repayment forecast"
            subtitle="Six months of scheduled payments with the cash cover behind each"
          />
          <CardBody className="px-0 sm:px-0">
            <DataTable
              columns={scheduleColumns}
              rows={repaymentSchedule}
              rowKey={(r) => r.month}
              caption="Repayment schedule with cash cover"
            />
            <p className="px-5 pt-4 text-[11.5px] leading-relaxed text-ink-soft sm:px-6">
              Cash cover is projected free cash divided by that month's EMI. Below 2× is where a
              missed payment becomes plausible; below 1× it is likely.
            </p>
          </CardBody>
        </Card>

        <ChartFrame
          className="lg:col-span-2"
          title="Outstanding balance"
          subtitle="Projected reduction across the horizon"
          labelKey="month"
          labelHeader="Month"
          rows={repaymentSchedule}
          series={[{ key: 'closingOutstanding', label: 'Outstanding', color: SERIES_HEX[3], format: inr }]}
        >
          <TrendChart
            data={repaymentSchedule}
            labelKey="month"
            height={280}
            series={[{ key: 'closingOutstanding', label: 'Outstanding', color: SERIES_HEX[3], format: inr }]}
          />
        </ChartFrame>
      </div>

      <div className="rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
        <SectionLabel className="text-brand-700">Loan-aware forecasting</SectionLabel>
        <p className="mt-2.5 max-w-3xl text-[12.5px] leading-relaxed text-ink-muted text-pretty">
          Every EMI here is a committed outflow inside the six-month cash flow model — not an
          afterthought applied to the result. That is why the September risk was detected 38 days
          out: the model saw both payments landing in a fortnight where inflow was already
          compressed. Closing the {inrCompact(5_04_200)} outstanding early would free{' '}
          {inr(loanSummary.monthlyObligation)} a month, but the interest saving is smaller than the
          working-capital cost of doing it before the festival quarter.
        </p>
      </div>
    </div>
  )
}
