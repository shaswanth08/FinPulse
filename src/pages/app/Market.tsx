import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, LineChart as LineIcon, Sparkles, TrendingUp } from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { InsightCard } from '../../components/dashboard/InsightCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { ButtonLink } from '../../components/ui/Button'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { Sparkline, TrendChart } from '../../components/charts/Charts'
import { commodities, marketInsights, supplierPriceTrends } from '../../data/intelligence'
import { SERIES_HEX, STATUS_HEX } from '../../lib/viz'
import { cn, inr, inrCompact } from '../../lib/utils'

const WEEK_LABELS = ['W26', 'W27', 'W28', 'W29', 'W30', 'W31', 'W32']

export default function Market() {
  const [selectedId, setSelectedId] = useState(commodities[0]!.id)
  const selected = commodities.find((c) => c.id === selectedId)!

  const historyRows = selected.history.map((v, i) => ({
    week: WEEK_LABELS[i] ?? `W${i}`,
    price: v,
  }))
  const forecastRows = [
    ...historyRows,
    { week: '+2wk', price: Math.round((selected.price + selected.forecast30) / 2) },
    { week: '+4wk', price: selected.forecast30 },
  ]

  const rising = commodities.filter((c) => c.trend === 'rising')
  const falling = commodities.filter((c) => c.trend === 'falling')
  const totalOpportunity = marketInsights.reduce((a, i) => a + i.impact, 0)

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <Badge tone="brand" icon={<Sparkles className="h-3 w-3" />}>
            Agmarknet + supplier feeds · updated this morning
          </Badge>
        }
        title="Market Intelligence"
        subtitle="Commodity prices and supplier trends for the lines you actually stock, with a 30-day forecast on each. The point is timing: when to buy forward and when to hold a shelf price."
      />

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Identified opportunity"
            value={totalOpportunity}
            format={inr}
            accent={STATUS_HEX.good}
            icon={<TrendingUp className="h-4 w-4" />}
            footer="Across 3 live price signals"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Lines with rising cost"
            value={rising.length}
            format={(n) => String(Math.round(n))}
            accent={STATUS_HEX.critical}
            icon={<ArrowUpRight className="h-4 w-4" />}
            footer={`Led by ${rising[0]!.name} at +${rising[0]!.change.toFixed(1)}%`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Lines with falling cost"
            value={falling.length}
            format={(n) => String(Math.round(n))}
            accent={STATUS_HEX.good}
            icon={<ArrowDownRight className="h-4 w-4" />}
            footer={`${falling[0]!.name} down ${Math.abs(falling[0]!.change).toFixed(1)}%`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Basket cost index"
            value={106.4}
            format={(n) => n.toFixed(1)}
            delta={2.8}
            deltaPeriod="vs March"
            deltaInvert
            accent={SERIES_HEX[0]}
            trend={[100, 101, 102, 103, 104, 106.4]}
            footer="Weighted by your purchase mix"
          />
        </MetricGridItem>
      </MetricGrid>

      <div className="grid gap-4 lg:grid-cols-3">
        {marketInsights.map((m, i) => (
          <motion.div
            key={m.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.45 }}
          >
            <InsightCard
              eyebrow={m.tone === 'good' ? 'Opportunity' : 'Act soon'}
              title={m.title}
              body={m.body}
              metric={`+${inrCompact(m.impact)}`}
              metricLabel={`${m.confidence}% confidence`}
              tone={m.tone === 'good' ? 'good' : 'warning'}
              icon={<Sparkles className="h-3 w-3" />}
              className="h-full"
            />
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader
            title="Commodity prices"
            subtitle="Your top six input lines by spend"
            icon={<LineIcon className="h-4 w-4" />}
          />
          <CardBody className="pt-0">
            <ul className="space-y-2">
              {commodities.map((c, i) => {
                const up = c.change > 0
                const active = c.id === selectedId
                return (
                  <motion.li
                    key={c.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.35 }}
                  >
                    <button
                      onClick={() => setSelectedId(c.id)}
                      className={cn(
                        'flex w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left transition-colors duration-200',
                        active ? 'border-brand-300 bg-brand-50/60' : 'border-line bg-white hover:border-brand-200',
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-semibold text-ink">{c.name}</span>
                        <span className="block truncate text-[11.5px] text-ink-soft">
                          {c.market} · per {c.unit}
                        </span>
                      </span>

                      <span className="hidden w-20 shrink-0 sm:block">
                        <Sparkline
                          data={c.history}
                          color={up ? STATUS_HEX.critical : STATUS_HEX.good}
                          height={26}
                        />
                      </span>

                      <span className="shrink-0 text-right">
                        <span className="block text-[14.5px] font-bold text-ink num">₹{c.price}</span>
                        <span
                          className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold num"
                          style={{ color: up ? STATUS_HEX.critical : 'var(--success-text)' }}
                        >
                          {up ? (
                            <ArrowUpRight className="h-3 w-3" aria-hidden />
                          ) : (
                            <ArrowDownRight className="h-3 w-3" aria-hidden />
                          )}
                          {Math.abs(c.change).toFixed(1)}%
                        </span>
                      </span>
                    </button>
                  </motion.li>
                )
              })}
            </ul>
          </CardBody>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <ChartFrame
            title={`${selected.name} — price and forecast`}
            subtitle={`7 weeks of history plus the 30-day model line · ${selected.forecastConfidence}% confidence`}
            labelKey="week"
            labelHeader="Week"
            rows={forecastRows}
            series={[{ key: 'price', label: `₹ per ${selected.unit}`, color: SERIES_HEX[0], format: (n) => `₹${n}` }]}
            footnote={`Forecast ₹${selected.forecast30} in 30 days — ${(((selected.forecast30 - selected.price) / selected.price) * 100).toFixed(1)}% from today.`}
          >
            <TrendChart
              data={forecastRows}
              labelKey="week"
              height={220}
              forecastFrom={7}
              yFormat={(n) => `₹${n}`}
              series={[{ key: 'price', label: `₹ per ${selected.unit}`, color: SERIES_HEX[0], format: (n) => `₹${n}` }]}
            />
          </ChartFrame>

          <Card>
            <CardHeader title="What this means" />
            <CardBody className="pt-0">
              <p className="text-[13px] leading-relaxed text-ink-muted text-pretty">{selected.note}</p>
              <dl className="mt-4 space-y-2.5 border-t border-line-soft pt-3.5">
                {[
                  ['Current', `₹${selected.price} / ${selected.unit}`],
                  ['Last week', `₹${selected.prevPrice}`],
                  ['30-day forecast', `₹${selected.forecast30}`],
                  ['Forecast confidence', `${selected.forecastConfidence}%`],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4">
                    <dt className="text-[12.5px] text-ink-muted">{k}</dt>
                    <dd className="text-[13px] font-semibold text-ink num">{v}</dd>
                  </div>
                ))}
              </dl>
              <ButtonLink to="/app/restocking" size="sm" variant="outline" className="mt-4 w-full">
                Open the restock plan
              </ButtonLink>
            </CardBody>
          </Card>
        </div>
      </div>

      <ChartFrame
        title="Supplier price index"
        subtitle="Indexed to 100 in March 2026. Kovai has become cheaper; Annapoorna has moved against you."
        labelKey="month"
        labelHeader="Month"
        rows={supplierPriceTrends}
        series={[
          { key: 'annapoorna', label: 'Annapoorna Wholesale', color: SERIES_HEX[0], format: (n) => String(n) },
          { key: 'kovai', label: 'Kovai Oils & Foods', color: SERIES_HEX[1], format: (n) => String(n) },
          { key: 'vinayaga', label: 'Sri Vinayaga FMCG', color: SERIES_HEX[2], format: (n) => String(n) },
        ]}
        footnote="An index above 100 means that supplier's basket costs more than it did in March. Annapoorna at 111 is worth a conversation before the festival indent."
      >
        <TrendChart
          data={supplierPriceTrends}
          labelKey="month"
          height={280}
          area={false}
          yFormat={(n) => String(n)}
          series={[
            { key: 'annapoorna', label: 'Annapoorna Wholesale', color: SERIES_HEX[0], format: (n) => String(n) },
            { key: 'kovai', label: 'Kovai Oils & Foods', color: SERIES_HEX[1], format: (n) => String(n) },
            { key: 'vinayaga', label: 'Sri Vinayaga FMCG', color: SERIES_HEX[2], format: (n) => String(n) },
          ]}
          refLines={[{ y: 100, label: 'March baseline', color: '#8C8CA6' }]}
        />
      </ChartFrame>

      <div className="rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
        <SectionLabel className="text-brand-700">Where this data comes from</SectionLabel>
        <p className="mt-2.5 max-w-3xl text-[12.5px] leading-relaxed text-ink-muted text-pretty">
          Spot rates are sourced from Agmarknet and the Coimbatore and Kovai wholesale markets, joined
          to the invoice prices your own suppliers charged. The 30-day forecast is a per-commodity
          model over arrival volumes, seasonality and the last two years of the same window.
        </p>
      </div>
    </div>
  )
}
