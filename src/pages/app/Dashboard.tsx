import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bot,
  CalendarHeart,
  CloudRain,
  Package,
  Receipt,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, Delta, Dot, SeverityBadge } from '../../components/ui/Badge'
import { ButtonLink } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { ScoreGauge, TrendChart } from '../../components/charts/Charts'
import { CellStack, DataTable, type Column } from '../../components/ui/DataTable'
import { dailySales, healthScore, monthToDate, today } from '../../data/business'
import { cashFlowForecast } from '../../data/forecast'
import { risks } from '../../data/forecast'
import { recommendations } from '../../data/forecast'
import { inventoryStats, products } from '../../data/catalog'
import { invoices, invoiceTotal } from '../../data/transactions'
import { weatherForecast, weatherNow, festivals, commodities } from '../../data/intelligence'
import { loanSummary } from '../../data/finance'
import { creditSummary } from '../../data/people'
import { SERIES_HEX } from '../../lib/viz'
import { inr, inrCompact, shortDate } from '../../lib/utils'
import type { Invoice } from '../../data/types'
import type { Severity } from '../../data/types'

const trendRows = dailySales.map((d) => ({
  date: shortDate(d.date),
  sales: d.sales,
  expenses: d.expenses,
  profit: d.sales - d.expenses,
}))

const forecastRows = cashFlowForecast.map((r) => ({
  month: r.month,
  net: r.actual ?? r.predicted,
  low: r.low,
  high: r.high,
}))

const topRisk = risks[0]!
const topRec = recommendations.find((r) => r.status === 'new')!
const nextFestival = festivals[0]!

export default function Dashboard() {
  const lowStock = products.filter((p) => p.stock < p.reorderPoint)
  const recentInvoices = invoices.slice(0, 6)

  const invoiceColumns: Column<Invoice>[] = [
    {
      key: 'customer',
      header: 'Customer',
      render: (r) => <CellStack primary={r.customerName} secondary={`${r.id} · ${r.channel}`} />,
    },
    {
      key: 'date',
      header: 'Date',
      hideBelow: 'md',
      render: (r) => <span className="text-ink-muted">{shortDate(r.date)}</span>,
    },
    {
      key: 'mode',
      header: 'Mode',
      hideBelow: 'sm',
      render: (r) => <span className="text-ink-muted">{r.mode}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <SeverityBadge
          severity={
            r.status === 'paid' ? 'good' : r.status === 'overdue' ? 'critical' : r.status === 'partial' ? 'warning' : 'info'
          }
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
        eyebrow={
          <Badge tone="brand" icon={<Sparkles className="h-3 w-3" />}>
            Forecast refreshed 6:00 AM · 87% confidence
          </Badge>
        }
        title="Good evening, Ravi"
        subtitle="Trading is 12.4% ahead of yesterday. One critical risk in September still needs a decision — three mitigations are ready."
        actions={
          <>
            <ButtonLink to="/app/copilot" variant="outline" icon={<Bot className="h-4 w-4" />}>
              Ask copilot
            </ButtonLink>
            <ButtonLink to="/app/sales" icon={<ShoppingCart className="h-4 w-4" />}>
              New sale
            </ButtonLink>
          </>
        }
      />

      {/* ------------------------------------------------------------ KPIs */}
      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Today's sales"
            value={today.sales}
            format={inr}
            delta={((today.sales - today.salesYesterday) / today.salesYesterday) * 100}
            deltaPeriod="vs yesterday"
            trend={dailySales.slice(-12).map((d) => d.sales)}
            trendColor={SERIES_HEX[0]}
            accent={SERIES_HEX[0]}
            icon={<ShoppingCart className="h-4 w-4" />}
            footer={`${today.billsCount} bills · ₹${today.avgTicket} average`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Today's expenses"
            value={today.expenses}
            format={inr}
            delta={((today.expenses - today.expensesYesterday) / today.expensesYesterday) * 100}
            deltaPeriod="vs yesterday"
            deltaInvert
            trend={dailySales.slice(-12).map((d) => d.expenses)}
            trendColor={SERIES_HEX[1]}
            accent={SERIES_HEX[1]}
            icon={<Wallet className="h-4 w-4" />}
            footer="Vegetable indent + milk route"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Today's profit"
            value={today.profit}
            format={inr}
            delta={((today.profit - today.profitYesterday) / today.profitYesterday) * 100}
            deltaPeriod="vs yesterday"
            trend={dailySales.slice(-12).map((d) => d.sales - d.expenses)}
            trendColor={SERIES_HEX[5]}
            accent={SERIES_HEX[5]}
            icon={<TrendingUp className="h-4 w-4" />}
            footer="43.4% gross on today's basket"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Cash balance"
            value={today.cashBalance}
            format={inr}
            delta={((today.cashBalance - today.cashBalanceLastWeek) / today.cashBalanceLastWeek) * 100}
            deltaPeriod="vs last week"
            trend={[3_08_200, 2_91_000, 3_37_500, 3_15_400, 3_42_580]}
            trendColor={SERIES_HEX[3]}
            accent={SERIES_HEX[3]}
            icon={<Wallet className="h-4 w-4" />}
            footer={`${inr(today.cashInHand)} in hand · ${inr(today.bankBalance)} bank`}
          />
        </MetricGridItem>
      </MetricGrid>

      {/* --------------------------------------------- critical risk banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link
          to="/app/risk"
          className="group flex flex-col gap-4 rounded-3xl border border-[#F7CFCF] bg-gradient-to-r from-[#FDECEC] to-[#FDECEC]/40 p-5 transition-shadow duration-300 hover:shadow-lift sm:flex-row sm:items-center"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-status-critical shadow-sm">
            <AlertTriangle className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity="critical" label="Critical risk" />
              <span className="text-[11.5px] font-semibold text-ink-soft num">
                {topRisk.probability}% probability · {topRisk.window}
              </span>
            </div>
            <p className="mt-1.5 text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink text-pretty">
              {topRisk.title}
            </p>
            <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-muted text-pretty">
              {topRisk.detail}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <div className="text-right">
              <p className="text-[20px] font-bold tracking-[-0.025em] text-status-critical num">
                −{inrCompact(topRisk.impact)}
              </p>
              <p className="text-[11px] text-ink-soft">exposure</p>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-ink-muted transition-transform duration-300 group-hover:translate-x-0.5">
              <ArrowRight className="h-4 w-4" aria-hidden />
            </span>
          </div>
        </Link>
      </motion.div>

      {/* ------------------------------------------------- main grid: 2 + 1 */}
      <div className="grid gap-4 xl:grid-cols-3">
        <ChartFrame
          className="xl:col-span-2"
          title="6-month cash flow forecast"
          subtitle="Actuals through August, then the model line with a P10–P90 band."
          labelKey="month"
          labelHeader="Month"
          rows={forecastRows}
          series={[{ key: 'net', label: 'Net cash flow', color: SERIES_HEX[0], format: inrCompact }]}
          action={
            <ButtonLink to="/app/forecast" variant="ghost" size="sm" iconRight={<ArrowUpRight className="h-3.5 w-3.5" />}>
              Details
            </ButtonLink>
          }
          footnote="Shaded region is forecast. Band shows the 10th–90th percentile range; plan against the band, not the centre line."
        >
          <TrendChart
            data={forecastRows}
            labelKey="month"
            height={280}
            forecastFrom={6}
            bandKeys={['low', 'high']}
            series={[{ key: 'net', label: 'Net cash flow', color: SERIES_HEX[0], format: inrCompact }]}
          />
        </ChartFrame>

        <Card className="flex flex-col">
          <CardHeader
            title="Business health"
            subtitle="Five weighted pillars, refreshed daily"
            icon={<TrendingUp className="h-4 w-4" />}
            action={
              <ButtonLink to="/app/health" variant="ghost" size="sm">
                Open
              </ButtonLink>
            }
          />
          <CardBody className="flex flex-1 flex-col">
            <ScoreGauge score={healthScore.overall} band={healthScore.band} label={`+${healthScore.overall - healthScore.lastMonth} vs last month`} />
            <ul className="mt-5 space-y-2.5">
              {healthScore.pillars.map((p) => (
                <li key={p.key} className="flex items-center gap-3">
                  <span className="w-[104px] shrink-0 truncate text-[12.5px] text-ink-muted">{p.name}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                    <motion.div
                      className="h-full rounded-full"
                      style={{
                        background:
                          p.score >= 75 ? '#0CA30C' : p.score >= 60 ? '#6C3EF4' : p.score >= 45 ? '#FAB219' : '#D03B3B',
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: `${p.score}%` }}
                      transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <span className="w-7 shrink-0 text-right text-[12px] font-semibold text-ink num">{p.score}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      {/* ------------------------------------------------ trend + AI insight */}
      <div className="grid gap-4 xl:grid-cols-3">
        <ChartFrame
          className="xl:col-span-2"
          title="Daily trading — last 30 days"
          subtitle="Sales against expenses. The three spikes are supplier settlement days."
          labelKey="date"
          labelHeader="Date"
          rows={trendRows}
          series={[
            { key: 'sales', label: 'Sales', color: SERIES_HEX[0], format: inr },
            { key: 'expenses', label: 'Expenses', color: SERIES_HEX[1], format: inr },
          ]}
          action={
            <ButtonLink to="/app/analytics" variant="ghost" size="sm" iconRight={<ArrowUpRight className="h-3.5 w-3.5" />}>
              Analytics
            </ButtonLink>
          }
        >
          <TrendChart
            data={trendRows}
            labelKey="date"
            height={250}
            series={[
              { key: 'sales', label: 'Sales', color: SERIES_HEX[0], format: inr },
              { key: 'expenses', label: 'Expenses', color: SERIES_HEX[1], format: inr },
            ]}
          />
        </ChartFrame>

        <Card className="flex flex-col overflow-hidden">
          <div className="bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" aria-hidden />
              <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-white/80">
                Top AI recommendation
              </p>
            </div>
            <p className="mt-3 text-[15px] font-semibold leading-snug text-pretty">{topRec.title}</p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-white/75 text-pretty">{topRec.summary}</p>
            <div className="mt-4 flex items-center gap-4 border-t border-white/20 pt-3.5">
              <div>
                <p className="text-[18px] font-bold tracking-[-0.02em] num">{inrCompact(topRec.impact)}</p>
                <p className="text-[11px] text-white/60">headroom recovered</p>
              </div>
              <div>
                <p className="text-[18px] font-bold tracking-[-0.02em] num">{topRec.confidence}%</p>
                <p className="text-[11px] text-white/60">confidence</p>
              </div>
              <div>
                <p className="text-[18px] font-bold tracking-[-0.02em]">{topRec.effort}</p>
                <p className="text-[11px] text-white/60">effort</p>
              </div>
            </div>
          </div>
          <CardBody className="flex-1 pt-4">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.07em] text-ink-soft">Next steps</p>
            <ol className="mt-3 space-y-2.5">
              {topRec.steps.map((s, i) => (
                <li key={s} className="flex gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-brand-50 text-[10.5px] font-bold text-brand-700 num">
                    {i + 1}
                  </span>
                  <span className="text-[12.5px] leading-relaxed text-ink-muted text-pretty">{s}</span>
                </li>
              ))}
            </ol>
            <ButtonLink to="/app/recommendations" variant="outline" size="sm" className="mt-4 w-full">
              View all recommendations
            </ButtonLink>
          </CardBody>
        </Card>
      </div>

      {/* ------------------------------------------------------ signals row */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SignalCard
          to="/app/weather"
          icon={<CloudRain className="h-4 w-4" />}
          eyebrow="Weather"
          title={weatherNow.condition}
          metric={`${weatherNow.temp}°C`}
          detail={`${weatherForecast[2]!.rain}mm expected Sunday · footfall modelled ${weatherForecast[2]!.footfallIndex - 100}%`}
          severity="serious"
        />
        <SignalCard
          to="/app/festival"
          icon={<CalendarHeart className="h-4 w-4" />}
          eyebrow="Festival"
          title={nextFestival.name}
          metric={`${nextFestival.daysAway}d`}
          detail={`+${nextFestival.expectedUplift}% uplift · ${inrCompact(nextFestival.expectedRevenue)} projected`}
          severity="info"
        />
        <SignalCard
          to="/app/restocking"
          icon={<Package className="h-4 w-4" />}
          eyebrow="Inventory"
          title={`${inventoryStats.lowStock} SKUs below reorder`}
          metric={inrCompact(inventoryStats.stockValue)}
          detail={`Stock value at cost · ${inventoryStats.expiringSoon} lines expiring this week`}
          severity="warning"
        />
        <SignalCard
          to="/app/market"
          icon={<TrendingUp className="h-4 w-4" />}
          eyebrow="Market"
          title={`${commodities[0]!.name} up ${commodities[0]!.change.toFixed(1)}%`}
          metric={`₹${commodities[0]!.price}`}
          detail="Buy forward before the Chaturthi surge — saves ₹3,040"
          severity="warning"
        />
      </div>

      {/* ---------------------------------------------- transactions + rail */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Recent transactions"
            subtitle="Latest bills across counter, phone and delivery channels"
            icon={<Receipt className="h-4 w-4" />}
            action={
              <ButtonLink to="/app/invoices" variant="ghost" size="sm" iconRight={<ArrowUpRight className="h-3.5 w-3.5" />}>
                All invoices
              </ButtonLink>
            }
          />
          <CardBody className="px-0 sm:px-0">
            <DataTable
              columns={invoiceColumns}
              rows={recentInvoices}
              rowKey={(r) => r.id}
              caption="Recent invoices"
              dense
            />
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Month to date" subtitle="7 of 31 days elapsed" />
            <CardBody className="space-y-3.5 pt-0">
              <MtdRow label="Revenue" value={inr(monthToDate.revenue)} sub={<Delta value={11.5} period="vs last month" />} />
              <MtdRow label="Expenses" value={inr(monthToDate.expenses)} sub={<span className="text-[12px] text-ink-soft">₹1.18L already fixed cost</span>} />
              <MtdRow label="Net margin" value={`${monthToDate.netMargin}%`} sub={<span className="text-[12px] text-ink-soft">16.4% timing-adjusted</span>} />
              <div className="border-t border-line-soft pt-3.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[12.5px] text-ink-muted">Monthly target</span>
                  <span className="text-[12.5px] font-semibold text-ink num">
                    {Math.round((monthToDate.revenue / monthToDate.target) * 100)}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                  <motion.div
                    className="h-full rounded-full bg-brand-600"
                    initial={{ width: 0 }}
                    animate={{ width: `${(monthToDate.revenue / monthToDate.target) * 100}%` }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
                <p className="mt-2 text-[11.5px] text-ink-soft">
                  {inr(monthToDate.target - monthToDate.revenue)} to go · on pace for {inrCompact(9_60_000)}
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Obligations & exposure" />
            <CardBody className="space-y-3 pt-0">
              <ExposureRow
                to="/app/loans"
                label="Loan outstanding"
                value={inr(loanSummary.totalOutstanding)}
                sub={`Next EMI ${inr(loanSummary.nextDueAmount)} on 3 Sep`}
                color={SERIES_HEX[3]}
              />
              <ExposureRow
                to="/app/credit"
                label="Customer credit"
                value={inr(creditSummary.totalOutstanding)}
                sub={`${inr(creditSummary.overdue30Plus)} past 30 days`}
                color={SERIES_HEX[2]}
              />
              <ExposureRow
                to="/app/inventory"
                label="Stock at cost"
                value={inr(inventoryStats.stockValue)}
                sub={`${lowStock.length} SKUs below reorder point`}
                color={SERIES_HEX[4]}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Quick actions" />
            <CardBody className="grid grid-cols-2 gap-2 pt-0">
              {[
                { label: 'New sale', to: '/app/sales', icon: ShoppingCart },
                { label: 'New invoice', to: '/app/invoices', icon: Receipt },
                { label: 'Log expense', to: '/app/expenses', icon: Wallet },
                { label: 'Restock plan', to: '/app/restocking', icon: Package },
              ].map((a) => (
                <Link
                  key={a.label}
                  to={a.to}
                  className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-3 transition-colors hover:border-brand-200 hover:bg-brand-50/50"
                >
                  <a.icon className="h-4 w-4 text-brand-600" aria-hidden />
                  <span className="text-[12.5px] font-semibold text-ink">{a.label}</span>
                </Link>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* --------------------------------------------------- copilot prompt */}
      <Card className="overflow-hidden">
        <div className="flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-teal-600 text-white">
            <Bot className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
              Ask the copilot anything about your business
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-muted text-pretty">
              Every answer comes back with the numbers, the chart, the sources and a confidence score.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {['Will I have enough cash in September?', 'Which customers should I chase?', 'What should I stock for Deepavali?'].map(
                (q) => (
                  <Link
                    key={q}
                    to={`/app/copilot?q=${encodeURIComponent(q)}`}
                    className="rounded-full border border-line bg-white px-3 py-1.5 text-[12.5px] font-medium text-ink-muted transition-colors hover:border-brand-200 hover:bg-brand-50/60 hover:text-ink"
                  >
                    {q}
                  </Link>
                ),
              )}
            </div>
          </div>
          <ButtonLink to="/app/copilot" size="lg" iconRight={<ArrowRight className="h-4 w-4" />} className="shrink-0">
            Open copilot
          </ButtonLink>
        </div>
      </Card>
    </div>
  )
}

function SignalCard({
  to,
  icon,
  eyebrow,
  title,
  metric,
  detail,
  severity,
}: {
  to: string
  icon: React.ReactNode
  eyebrow: string
  title: string
  metric: string
  detail: string
  severity: Severity
}) {
  return (
    <Link
      to={to}
      className="group flex flex-col rounded-3xl border border-white/70 bg-white/85 p-5 shadow-card backdrop-blur-xl transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.07em] text-ink-soft">
          <span className="text-brand-600">{icon}</span>
          {eyebrow}
        </span>
        <SeverityBadge severity={severity} label={severity === 'info' ? 'Planned' : severity === 'good' ? 'Good' : severity === 'warning' ? 'Watch' : 'Alert'} />
      </div>
      <p className="mt-3 text-[14.5px] font-semibold leading-snug tracking-[-0.01em] text-ink text-pretty">{title}</p>
      <p className="mt-1.5 text-[22px] font-bold tracking-[-0.03em] text-ink num">{metric}</p>
      <p className="mt-auto pt-3 text-[12px] leading-relaxed text-ink-soft text-pretty">{detail}</p>
    </Link>
  )
}

function MtdRow({ label, value, sub }: { label: string; value: string; sub?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-[13px] text-ink-muted">{label}</span>
      <span className="text-right">
        <span className="block text-[15px] font-semibold text-ink num">{value}</span>
        {sub ? <span className="mt-0.5 block">{sub}</span> : null}
      </span>
    </div>
  )
}

function ExposureRow({
  to,
  label,
  value,
  sub,
  color,
}: {
  to: string
  label: string
  value: string
  sub: string
  color: string
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-brand-50/50"
    >
      <Dot color={color} />
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-medium text-ink">{label}</span>
        <span className="block truncate text-[11.5px] text-ink-soft">{sub}</span>
      </span>
      <span className="shrink-0 text-[13.5px] font-semibold text-ink num">{value}</span>
    </Link>
  )
}
