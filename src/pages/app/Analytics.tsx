import { useState } from 'react'
import { BarChart3, Download, TrendingUp } from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Dot } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { BarSeriesChart, DonutChart, Heatmap, Meter, TrendChart } from '../../components/charts/Charts'
import { SegmentedControl } from '../../components/ui/FormControls'
import { monthlyHistory, trafficHeatmap } from '../../data/business'
import { categoryMix } from '../../data/catalog'
import { channelMix, topProducts } from '../../data/transactions'
import { SERIES_HEX, sequentialStep } from '../../lib/viz'
import { download, inr, inrCompact, toCsv } from '../../lib/utils'

type Measure = 'revenue' | 'profit' | 'orders'

export default function Analytics() {
  const { push } = useToast()
  const [measure, setMeasure] = useState<Measure>('revenue')

  const latest = monthlyHistory[monthlyHistory.length - 1]!
  const yearAgo = monthlyHistory[0]!
  const yoy = ((latest.revenue - yearAgo.revenue) / yearAgo.revenue) * 100

  const totalRevenue = monthlyHistory.reduce((a, m) => a + m.revenue, 0)
  const totalProfit = monthlyHistory.reduce((a, m) => a + m.profit, 0)
  const avgMargin = (totalProfit / totalRevenue) * 100
  const avgOrderValue = totalRevenue / monthlyHistory.reduce((a, m) => a + m.orders, 0)

  const measureMeta = {
    revenue: { label: 'Revenue', color: SERIES_HEX[0], format: inr },
    profit: { label: 'Net profit', color: SERIES_HEX[5], format: inr },
    orders: { label: 'Orders', color: SERIES_HEX[3], format: (n: number) => `${n.toLocaleString('en-IN')}` },
  }[measure]

  const marginRows = monthlyHistory.map((m) => ({
    month: m.month,
    margin: Number(((m.profit / m.revenue) * 100).toFixed(1)),
  }))

  const categoryDonut = categoryMix
    .slice()
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6)
    .map((c, i) => ({ name: c.name, value: c.revenue, color: SERIES_HEX[i]! }))

  const exportData = () => {
    download(
      'finpulse-analytics.csv',
      toCsv(
        monthlyHistory.map((m) => ({
          Month: m.month,
          Revenue: m.revenue,
          Expenses: m.expenses,
          Profit: m.profit,
          Orders: m.orders,
          'Margin %': ((m.profit / m.revenue) * 100).toFixed(1),
        })),
      ),
      'text/csv',
    )
    push({ tone: 'success', title: 'Exported', body: '12 months of performance data written to CSV.' })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Analytics"
        subtitle="Twelve months of trading performance broken down by month, category, channel and hour — the evidence base behind every prediction the model makes."
        actions={
          <Button variant="outline" icon={<Download className="h-4 w-4" />} onClick={exportData}>
            Export data
          </Button>
        }
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Trailing 12-month revenue"
            value={totalRevenue}
            format={inr}
            delta={yoy}
            deltaPeriod="year over year"
            accent={SERIES_HEX[0]}
            trend={monthlyHistory.map((m) => m.revenue)}
            footer={`Best month ${monthlyHistory.reduce((a, b) => (b.revenue > a.revenue ? b : a)).month}`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Trailing 12-month profit"
            value={totalProfit}
            format={inr}
            delta={13.2}
            deltaPeriod="year over year"
            accent={SERIES_HEX[5]}
            trend={monthlyHistory.map((m) => m.profit)}
            trendColor={SERIES_HEX[5]}
            footer={`${avgMargin.toFixed(1)}% average net margin`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Average order value"
            value={avgOrderValue}
            format={inr}
            delta={4.8}
            deltaPeriod="vs last year"
            accent={SERIES_HEX[3]}
            footer="Across 34,476 orders"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Repeat customer share"
            value={68}
            format={(n) => `${Math.round(n)}%`}
            delta={5.4}
            deltaPeriod="vs last year"
            accent={SERIES_HEX[1]}
            footer="Of monthly revenue from returning buyers"
          />
        </MetricGridItem>
      </MetricGrid>

      <ChartFrame
        title={`${measureMeta.label} by month`}
        subtitle="Twelve months. October and November are the festival quarter."
        labelKey="month"
        labelHeader="Month"
        rows={monthlyHistory}
        series={[{ key: measure, label: measureMeta.label, color: measureMeta.color, format: measureMeta.format }]}
        action={
          <SegmentedControl
            size="sm"
            ariaLabel="Measure"
            value={measure}
            onChange={setMeasure}
            options={[
              { value: 'revenue', label: 'Revenue' },
              { value: 'profit', label: 'Profit' },
              { value: 'orders', label: 'Orders' },
            ]}
          />
        }
      >
        <TrendChart
          data={monthlyHistory}
          labelKey="month"
          height={310}
          yFormat={measure === 'orders' ? (n) => n.toLocaleString('en-IN') : inrCompact}
          series={[{ key: measure, label: measureMeta.label, color: measureMeta.color, format: measureMeta.format }]}
        />
      </ChartFrame>

      <div className="grid gap-4 lg:grid-cols-5">
        <ChartFrame
          className="lg:col-span-3"
          title="Revenue against expenses"
          subtitle="The gap is gross cash generation"
          labelKey="month"
          labelHeader="Month"
          rows={monthlyHistory}
          series={[
            { key: 'revenue', label: 'Revenue', color: SERIES_HEX[0], format: inr },
            { key: 'expenses', label: 'Expenses', color: SERIES_HEX[1], format: inr },
          ]}
        >
          <BarSeriesChart
            data={monthlyHistory}
            labelKey="month"
            height={290}
            series={[
              { key: 'revenue', label: 'Revenue', color: SERIES_HEX[0], format: inr },
              { key: 'expenses', label: 'Expenses', color: SERIES_HEX[1], format: inr },
            ]}
          />
        </ChartFrame>

        <ChartFrame
          className="lg:col-span-2"
          title="Net margin"
          subtitle="Percent of revenue kept as profit"
          labelKey="month"
          labelHeader="Month"
          rows={marginRows}
          series={[{ key: 'margin', label: 'Net margin', color: SERIES_HEX[5], format: (n) => `${n}%` }]}
          footnote="Margin peaks in the festival quarter because high-margin categories — snacks, gifting, fresh produce — take a larger share of the basket."
        >
          <TrendChart
            data={marginRows}
            labelKey="month"
            height={290}
            yFormat={(n) => `${n}%`}
            series={[{ key: 'margin', label: 'Net margin', color: SERIES_HEX[5], format: (n) => `${n}%` }]}
            refLines={[{ y: avgMargin, label: 'Average', color: '#8C8CA6' }]}
          />
        </ChartFrame>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Revenue by category" subtitle="Month to date" />
          <CardBody className="pt-0">
            <DonutChart
              data={categoryDonut}
              centerValue={inrCompact(categoryMix.reduce((a, c) => a + c.revenue, 0))}
              centerLabel="total"
            />
            <ul className="mt-3 space-y-2">
              {categoryDonut.map((d) => (
                <li key={d.name} className="flex items-center gap-2.5">
                  <Dot color={d.color} />
                  <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-muted">{d.name}</span>
                  <span className="shrink-0 text-[12.5px] font-semibold text-ink num">{inrCompact(d.value)}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Margin by category" subtitle="Where the profit actually is" icon={<TrendingUp className="h-4 w-4" />} />
          <CardBody className="space-y-3.5 pt-0">
            {categoryMix
              .slice()
              .sort((a, b) => b.margin - a.margin)
              .map((c) => (
                <div key={c.name}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-[12.5px] text-ink-muted">{c.name}</span>
                    <span className="shrink-0 text-[12.5px] font-semibold text-ink num">{c.margin.toFixed(1)}%</span>
                  </div>
                  <div className="mt-1.5">
                    <Meter value={(c.margin / 30) * 100} tone={c.margin > 20 ? 'good' : c.margin > 12 ? 'brand' : 'warning'} height={5} />
                  </div>
                </div>
              ))}
            <p className="border-t border-line-soft pt-3 text-[11.5px] leading-relaxed text-ink-soft text-pretty">
              Staples carry 33% of revenue at 11.2% margin. Shifting two points of basket mix toward
              snacks and household would add roughly ₹14K a month.
            </p>
          </CardBody>
        </Card>

        <ChartFrame
          title="Revenue by channel"
          subtitle="Counter still dominates, delivery is growing fastest"
          labelKey="name"
          labelHeader="Channel"
          rows={channelMix}
          series={[{ key: 'value', label: 'Revenue', color: SERIES_HEX[3], format: inr }]}
        >
          <BarSeriesChart
            data={channelMix}
            labelKey="name"
            height={260}
            horizontal
            series={[{ key: 'value', label: 'Revenue', color: SERIES_HEX[3], format: inr }]}
          />
        </ChartFrame>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader
            title="Trading intensity"
            subtitle="Average bills by hour and weekday"
            icon={<BarChart3 className="h-4 w-4" />}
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
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { label: 'Peak slot', value: 'Sat 7 PM', sub: '26 bills average' },
                { label: 'Quietest slot', value: 'Tue 3 PM', sub: '5 bills average' },
                { label: 'Evening share', value: '41%', sub: 'of weekly bills, 5–8 PM' },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-line bg-canvas/60 p-3.5">
                  <p className="text-[11px] text-ink-soft">{s.label}</p>
                  <p className="mt-1 text-[15px] font-bold text-ink">{s.value}</p>
                  <p className="text-[11px] text-ink-soft num">{s.sub}</p>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Product performance" subtitle="Units, revenue and margin this month" />
          <CardBody className="px-0 pt-0 sm:px-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[380px] border-collapse text-left">
                <caption className="sr-only">Product performance</caption>
                <thead>
                  <tr className="border-b border-line">
                    {['Product', 'Units', 'Revenue', 'Margin'].map((h, i) => (
                      <th
                        key={h}
                        className={`px-4 pb-2.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.055em] text-ink-soft ${i > 0 ? 'text-right' : ''}`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((p) => (
                    <tr key={p.name} className="border-b border-line-soft last:border-0">
                      <td className="px-4 py-3 text-[12.5px] font-medium text-ink">{p.name}</td>
                      <td className="px-4 py-3 text-right text-[12.5px] text-ink-muted num">
                        {p.units.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-right text-[12.5px] font-semibold text-ink num">
                        {inrCompact(p.revenue)}
                      </td>
                      <td
                        className="px-4 py-3 text-right text-[12.5px] font-semibold num"
                        style={{ color: p.margin > 20 ? 'var(--success-text)' : '#5B5B72' }}
                      >
                        {p.margin.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 pt-4 sm:px-6">
              <SectionLabel>Reading this</SectionLabel>
              <p className="mt-2 text-[12px] leading-relaxed text-ink-muted text-pretty">
                Milk is the largest revenue line but the smallest profit contributor. It earns its
                shelf space by bringing people through the door — 61% of milk buyers add something
                else to the basket.
              </p>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
