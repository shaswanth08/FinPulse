import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Brain, Download, Info, LineChart as LineIcon, RefreshCw, Sparkles, TrendingDown } from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, Dot, SeverityBadge } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { ModelExplanation } from '../../components/ui/ModelExplanation'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { BarSeriesChart, Meter, TrendChart } from '../../components/charts/Charts'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { SegmentedControl } from '../../components/ui/FormControls'
import {
  OPERATING_FLOOR,
  cashFlowForecast,
  forecastMeta,
  weeklyForecast,
} from '../../data/forecast'
import { SERIES_HEX } from '../../lib/viz'
import { download, inr, inrCompact, toCsv } from '../../lib/utils'

type Horizon = '3m' | '6m'
type View = 'net' | 'closing'

/** Chart rows carry only chartable scalars; `isForecast` is expressed by `forecastFrom`. */
const monthRows = cashFlowForecast.map((r) => ({
  month: r.month,
  net: r.actual ?? r.predicted,
  low: r.low,
  high: r.high,
  closing: r.closing,
}))

const troughMonth = cashFlowForecast.reduce((min, r) => (r.closing < min.closing ? r : min))
const peakMonth = cashFlowForecast.reduce((max, r) => (r.predicted > max.predicted ? r : max))

export default function Forecast() {
  const { push } = useToast()
  const [horizon, setHorizon] = useState<Horizon>('6m')
  const [view, setView] = useState<View>('net')
  const [regenerating, setRegenerating] = useState(false)

  const rows = useMemo(() => (horizon === '3m' ? monthRows.slice(0, 9) : monthRows), [horizon])
  const forecastStart = 6

  const series =
    view === 'net'
      ? [{ key: 'net', label: 'Net cash flow', color: SERIES_HEX[0], format: inrCompact }]
      : [{ key: 'closing', label: 'Closing cash', color: SERIES_HEX[3], format: inrCompact }]

  const regenerate = () => {
    setRegenerating(true)
    setTimeout(() => {
      setRegenerating(false)
      push({
        tone: 'success',
        title: 'Forecast regenerated',
        body: 'Model v3.2 re-ran over 2,846 daily closes. Confidence held at 87%.',
      })
    }, 1400)
  }

  const exportCsv = () => {
    download(
      'finpulse-cash-flow-forecast.csv',
      toCsv(
        cashFlowForecast.map((r) => ({
          Month: r.month,
          Actual: r.actual ?? '',
          Predicted: r.predicted,
          P10: r.low,
          P90: r.high,
          'Closing cash': r.closing,
          Type: r.isForecast ? 'Forecast' : 'Actual',
        })),
      ),
      'text/csv',
    )
    push({ tone: 'success', title: 'Exported', body: 'finpulse-cash-flow-forecast.csv downloaded.' })
  }

  const confidenceColumns: Column<{ month: string; confidence: number }>[] = [
    { key: 'month', header: 'Month', render: (r) => <span className="font-medium">{r.month}</span> },
    {
      key: 'bar',
      header: 'Confidence',
      render: (r) => <Meter value={r.confidence} tone={r.confidence >= 85 ? 'good' : r.confidence >= 75 ? 'brand' : 'warning'} height={6} />,
    },
    { key: 'value', header: '', numeric: true, width: '64px', render: (r) => <span className="font-semibold">{r.confidence}%</span> },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <Badge tone="brand" icon={<Sparkles className="h-3 w-3" />}>
            {forecastMeta.modelVersion} · generated 6:00 AM today
          </Badge>
        }
        title="Cash Flow Prediction Center"
        subtitle="Six months of projected cash generation and closing position, with a P10–P90 band on every month. Actuals run through August; everything after is modelled."
        actions={
          <>
            <Button variant="outline" icon={<Download className="h-4 w-4" />} onClick={exportCsv}>
              Export CSV
            </Button>
            <Button icon={<RefreshCw className="h-4 w-4" />} loading={regenerating} onClick={regenerate}>
              Regenerate
            </Button>
          </>
        }
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Projected closing cash — Jan 27"
            value={7_92_600}
            format={inr}
            delta={131.3}
            deltaPeriod="vs today"
            accent={SERIES_HEX[0]}
            trend={cashFlowForecast.map((r) => r.closing)}
            footer="End of the 6-month horizon"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Lowest point in horizon"
            value={troughMonth.closing}
            format={inr}
            accent={'#D03B3B'}
            icon={<TrendingDown className="h-4 w-4" />}
            footer={`${troughMonth.month} · ${inrCompact(OPERATING_FLOOR - troughMonth.closing)} below the operating floor`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Strongest month"
            value={peakMonth.predicted}
            format={inr}
            accent={SERIES_HEX[5]}
            footer={`${peakMonth.month} · Deepavali quarter`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Model confidence"
            value={forecastMeta.overallConfidence}
            format={(n) => `${Math.round(n)}%`}
            accent={SERIES_HEX[3]}
            icon={<Brain className="h-4 w-4" />}
            footer={`${forecastMeta.backtestMape}% MAPE · ${forecastMeta.backtestWindow}`}
          />
        </MetricGridItem>
      </MetricGrid>

      <ChartFrame
        title={view === 'net' ? 'Net cash flow by month' : 'Closing cash position by month'}
        subtitle={
          view === 'net'
            ? 'Cash generated each month. The shaded region is forecast; the band is the P10–P90 range.'
            : 'Cash on hand at each month end, against the ₹2.40L operating floor.'
        }
        labelKey="month"
        labelHeader="Month"
        rows={rows}
        series={series}
        action={
          <div className="flex items-center gap-2">
            <SegmentedControl
              size="sm"
              ariaLabel="Chart measure"
              value={view}
              onChange={setView}
              options={[
                { value: 'net', label: 'Net flow' },
                { value: 'closing', label: 'Closing cash' },
              ]}
            />
            <SegmentedControl
              size="sm"
              ariaLabel="Horizon"
              value={horizon}
              onChange={setHorizon}
              options={[
                { value: '3m', label: '3M' },
                { value: '6m', label: '6M' },
              ]}
            />
          </div>
        }
        footnote={
          view === 'closing'
            ? 'The dashed line is the ₹2.40L operating floor — the minimum cash needed to cover a normal fortnight of trading plus committed EMIs.'
            : 'Band shows the 10th–90th percentile. A wide band means the model has few comparable historical periods for that month.'
        }
      >
        <TrendChart
          data={rows}
          labelKey="month"
          height={330}
          forecastFrom={forecastStart}
          bandKeys={view === 'net' ? ['low', 'high'] : undefined}
          series={series}
          refLines={
            view === 'closing'
              ? [{ y: OPERATING_FLOOR, label: 'Operating floor ₹2.40L', color: '#D03B3B' }]
              : undefined
          }
        />
      </ChartFrame>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="What the model is saying"
            subtitle="Plain-language reading of the six-month projection"
            icon={<LineIcon className="h-4 w-4" />}
          />
          <CardBody className="pt-0">
            <p className="text-[14px] leading-relaxed text-ink-muted text-pretty">
              {forecastMeta.narrative}
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                { label: 'September trough', value: inrCompact(troughMonth.closing), tone: 'critical' as const, sub: 'below floor' },
                { label: 'November peak', value: inrCompact(peakMonth.predicted), tone: 'good' as const, sub: 'net generation' },
                { label: 'Horizon growth', value: '+131%', tone: 'brand' as const, sub: 'closing cash' },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-line bg-canvas/60 p-4"
                >
                  <p className="text-[11.5px] text-ink-soft">{s.label}</p>
                  <p
                    className="mt-1.5 text-[20px] font-bold tracking-[-0.025em] num"
                    style={{
                      color: s.tone === 'critical' ? '#D03B3B' : s.tone === 'good' ? 'var(--success-text)' : '#6C3EF4',
                    }}
                  >
                    {s.value}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-ink-soft">{s.sub}</p>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <ModelExplanation
                drivers={forecastMeta.drivers}
                confidence={forecastMeta.overallConfidence}
                model={`${forecastMeta.modelVersion} · trained on ${forecastMeta.trainedOn}`}
              />
            </div>
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Confidence by month" subtitle="Accuracy decays with distance" />
            <CardBody className="px-2 pt-0 sm:px-2">
              <DataTable
                columns={confidenceColumns}
                rows={forecastMeta.confidenceByMonth}
                rowKey={(r) => r.month}
                caption="Model confidence by forecast month"
                dense
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Method" icon={<Info className="h-4 w-4" />} />
            <CardBody className="pt-0">
              <p className="text-[12.5px] leading-relaxed text-ink-muted text-pretty">
                {forecastMeta.method}
              </p>
              <dl className="mt-4 space-y-2.5 border-t border-line-soft pt-3.5">
                {[
                  ['Backtest MAPE', `${forecastMeta.backtestMape}%`],
                  ['Validation', forecastMeta.backtestWindow],
                  ['Training data', forecastMeta.trainedOn],
                  ['Horizon', `${forecastMeta.horizonMonths} months`],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4">
                    <dt className="text-[12px] text-ink-soft">{k}</dt>
                    <dd className="text-right text-[12px] font-semibold text-ink num">{v}</dd>
                  </div>
                ))}
              </dl>
            </CardBody>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <ChartFrame
          className="lg:col-span-3"
          title="Weekly detail through the September pinch"
          subtitle="Inflow against outflow, week by week. Week of 21 September is the trough."
          labelKey="week"
          labelHeader="Week beginning"
          rows={weeklyForecast}
          series={[
            { key: 'inflow', label: 'Inflow', color: SERIES_HEX[5], format: inr },
            { key: 'outflow', label: 'Outflow', color: SERIES_HEX[2], format: inr },
          ]}
        >
          <BarSeriesChart
            data={weeklyForecast}
            labelKey="week"
            height={270}
            series={[
              { key: 'inflow', label: 'Inflow', color: SERIES_HEX[5], format: inr },
              { key: 'outflow', label: 'Outflow', color: SERIES_HEX[2], format: inr },
            ]}
          />
        </ChartFrame>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Closing cash by week"
            subtitle="Against the ₹2.40L operating floor"
            action={<SeverityBadge severity="critical" label="2 weeks below" />}
          />
          <CardBody className="pt-0">
            <ul className="space-y-2.5">
              {weeklyForecast.map((w, i) => {
                const below = w.closing < OPERATING_FLOOR
                const pctOfMax = (w.closing / 5_00_000) * 100
                return (
                  <motion.li
                    key={w.week}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.4 }}
                    className="flex items-center gap-3"
                  >
                    <span className="w-14 shrink-0 text-[12px] font-medium text-ink-muted">{w.week}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: below ? '#D03B3B' : SERIES_HEX[3] }}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, pctOfMax)}%` }}
                        transition={{ duration: 0.8, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                    <span
                      className="w-16 shrink-0 text-right text-[12px] font-semibold num"
                      style={{ color: below ? '#D03B3B' : '#0B0B14' }}
                    >
                      {inrCompact(w.closing)}
                    </span>
                  </motion.li>
                )
              })}
            </ul>

            <div className="mt-5 rounded-2xl border border-[#F7CFCF] bg-[#FDECEC]/60 p-4">
              <p className="text-[12.5px] font-semibold text-ink">
                Two weeks fall below the operating floor
              </p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted text-pretty">
                Weeks of 14 and 21 September. The risk engine has three mitigations that together lift
                the trough to ₹3.27L.
              </p>
              <ButtonLink to="/app/risk" size="sm" className="mt-3">
                Review mitigations
              </ButtonLink>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Month-by-month projection"
          subtitle="Actuals, model line, confidence band and projected closing position"
          action={
            <div className="flex items-center gap-3 text-[11.5px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <Dot color={SERIES_HEX[0]} /> Forecast
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Dot color="#8C8CA6" /> Actual
              </span>
            </div>
          }
        />
        <CardBody className="px-0 sm:px-0">
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <caption className="sr-only">Month by month cash flow projection</caption>
              <thead>
                <tr className="border-b border-line">
                  {['Month', 'Type', 'Actual', 'Predicted', 'P10 – P90', 'Closing cash'].map((h, i) => (
                    <th
                      key={h}
                      className={`px-4 pb-2.5 pt-1 text-[11.5px] font-semibold uppercase tracking-[0.055em] text-ink-soft ${i >= 2 ? 'text-right' : ''}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cashFlowForecast.map((r) => (
                  <tr key={r.month} className="border-b border-line-soft last:border-0">
                    <td className="px-4 py-3 text-[13.5px] font-medium text-ink">{r.month}</td>
                    <td className="px-4 py-3">
                      <Badge tone={r.isForecast ? 'brand' : 'neutral'}>
                        {r.isForecast ? 'Forecast' : 'Actual'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right text-[13.5px] text-ink-muted num">
                      {r.actual ? inr(r.actual) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right text-[13.5px] font-semibold text-ink num">
                      {inr(r.predicted)}
                    </td>
                    <td className="px-4 py-3 text-right text-[12.5px] text-ink-soft num">
                      {inrCompact(r.low)} – {inrCompact(r.high)}
                    </td>
                    <td
                      className="px-4 py-3 text-right text-[13.5px] font-semibold num"
                      style={{ color: r.closing < OPERATING_FLOOR ? '#D03B3B' : '#0B0B14' }}
                    >
                      {inr(r.closing)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
        <div className="min-w-0">
          <SectionLabel>Model a change</SectionLabel>
          <p className="mt-1.5 text-[14px] font-semibold text-ink">
            Want to see how a decision changes this projection?
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-muted text-pretty">
            The what-if simulator re-runs the same model with your assumptions applied.
          </p>
        </div>
        <ButtonLink to="/app/simulator" size="lg">
          Open simulator
        </ButtonLink>
      </div>
    </div>
  )
}
