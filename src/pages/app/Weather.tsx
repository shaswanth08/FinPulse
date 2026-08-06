import { motion } from 'framer-motion'
import {
  CloudRain,
  Droplets,
  Sparkles,
  Sun,
  Thermometer,
  TrendingDown,
  Umbrella,
  Wind,
} from 'lucide-react'
import { MetricCard } from '../../components/dashboard/MetricCard'
import { InsightCard } from '../../components/dashboard/InsightCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, SeverityBadge } from '../../components/ui/Badge'
import { ButtonLink } from '../../components/ui/Button'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { BarSeriesChart, TrendChart } from '../../components/charts/Charts'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { weatherForecast, weatherImpact, weatherNow } from '../../data/intelligence'
import { SERIES_HEX, STATUS_HEX } from '../../lib/viz'
import { cn, inr, inrCompact } from '../../lib/utils'

const CONDITION_ICON: Record<string, typeof CloudRain> = {
  Rain: CloudRain,
  'Heavy rain': Umbrella,
  Cloudy: CloudRain,
  'Partly sunny': Sun,
}

type RainDay = (typeof weatherImpact.historicalRainDays)[number]

export default function Weather() {
  const rainColumns: Column<RainDay>[] = [
    { key: 'event', header: 'Date', render: (r) => <span className="font-medium">{r.event}</span> },
    { key: 'rain', header: 'Rainfall', numeric: true, render: (r) => `${r.rain}mm` },
    { key: 'baseline', header: 'Expected', numeric: true, render: (r) => inr(r.baseline) },
    { key: 'revenue', header: 'Actual', numeric: true, render: (r) => inr(r.revenue) },
    {
      key: 'delta',
      header: 'Impact',
      numeric: true,
      render: (r) => (
        <span className="font-semibold" style={{ color: STATUS_HEX.critical }}>
          {(((r.revenue - r.baseline) / r.baseline) * 100).toFixed(0)}%
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <Badge tone="serious" icon={<Umbrella className="h-3 w-3" />}>
            IMD orange alert active
          </Badge>
        }
        title="Weather Intelligence"
        subtitle={`${weatherNow.city} · ${weatherNow.season}. Forecast rainfall is correlated against your own trading history, so a weather warning becomes a concrete indent and staffing decision.`}
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex flex-col gap-4 rounded-3xl border border-[#FBD9CB] bg-gradient-to-r from-[#FEEEE7] to-[#FEEEE7]/40 p-5 sm:flex-row sm:items-center"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-[#EC835A] shadow-sm">
          <Umbrella className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <SeverityBadge severity="serious" label="Weather alert" />
          <p className="mt-2 text-[15px] font-semibold leading-snug text-ink">{weatherImpact.summary ? weatherNow.alert.title : ''}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-muted text-pretty">{weatherNow.alert.body}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[22px] font-bold tracking-[-0.03em] num" style={{ color: STATUS_HEX.critical }}>
            −{inrCompact(Math.abs(weatherImpact.revenueDelta))}
          </p>
          <p className="text-[11px] text-ink-soft">modelled revenue impact</p>
        </div>
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-4">
        <Card className="overflow-hidden lg:col-span-1">
          <div className="bg-gradient-to-br from-[#2A78D6] to-[#1A4E8F] p-6 text-white">
            <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-white/70">Right now</p>
            <div className="mt-3 flex items-end gap-3">
              <span className="text-[48px] font-bold leading-none tracking-[-0.04em]">
                {weatherNow.temp}°
              </span>
              <span className="pb-1.5 text-[13px] text-white/75">feels {weatherNow.feelsLike}°</span>
            </div>
            <p className="mt-2 text-[14px] font-semibold">{weatherNow.condition}</p>
            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/20 pt-4">
              {[
                { icon: Droplets, label: 'Humidity', value: `${weatherNow.humidity}%` },
                { icon: Wind, label: 'Wind', value: `${weatherNow.wind} km/h` },
                { icon: Umbrella, label: 'Rain', value: `${weatherNow.rainfallMm}mm` },
              ].map((m) => (
                <div key={m.label}>
                  <m.icon className="h-3.5 w-3.5 text-white/60" aria-hidden />
                  <p className="mt-1.5 text-[14px] font-bold num">{m.value}</p>
                  <p className="text-[10.5px] text-white/60">{m.label}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-3">
          <MetricCard
            label="Modelled revenue impact"
            value={Math.abs(weatherImpact.revenueDelta)}
            format={(n) => `−${inr(n)}`}
            accent={STATUS_HEX.critical}
            icon={<TrendingDown className="h-4 w-4" />}
            footer="Across the 4-day rain window"
          />
          <MetricCard
            label="Footfall change"
            value={Math.abs(weatherImpact.footfallDelta)}
            format={(n) => `−${Math.round(n)}%`}
            accent={STATUS_HEX.warning}
            footer="Walk-in traffic on heavy-rain days"
          />
          <MetricCard
            label="Delivery uplift"
            value={weatherImpact.deliveryUplift}
            format={(n) => `+${Math.round(n)}%`}
            accent={STATUS_HEX.good}
            footer="Home delivery absorbs 40% of the loss"
          />
        </div>
      </div>

      {/* 7 day forecast */}
      <Card>
        <CardHeader
          title="7-day forecast and modelled footfall"
          subtitle="Footfall index is 100 = a normal trading day for this weekday"
          icon={<Thermometer className="h-4 w-4" />}
        />
        <CardBody className="pt-0">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {weatherForecast.map((d, i) => {
              const Icon = CONDITION_ICON[d.condition] ?? CloudRain
              const bad = d.footfallIndex < 70
              return (
                <motion.div
                  key={d.day}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.4 }}
                  className={cn(
                    'rounded-2xl border p-3.5 text-center',
                    bad ? 'border-[#F7CFCF] bg-[#FDECEC]/50' : 'border-line bg-white',
                  )}
                >
                  <p className="text-[12px] font-semibold text-ink">{d.day}</p>
                  <Icon
                    className={cn('mx-auto mt-2.5 h-6 w-6', bad ? 'text-status-critical' : 'text-[#2A78D6]')}
                    aria-hidden
                  />
                  <p className="mt-2.5 text-[15px] font-bold text-ink num">
                    {d.tempMax}°<span className="text-[12px] font-medium text-ink-soft"> / {d.tempMin}°</span>
                  </p>
                  <p className="mt-1 text-[11px] text-ink-soft num">{d.rain}mm · {d.chance}%</p>
                  <div className="mt-3 border-t border-line-soft pt-2.5">
                    <p
                      className="text-[15px] font-bold num"
                      style={{ color: bad ? STATUS_HEX.critical : d.footfallIndex > 100 ? 'var(--success-text)' : '#0B0B14' }}
                    >
                      {d.footfallIndex}
                    </p>
                    <p className="text-[10px] text-ink-soft">footfall index</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </CardBody>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartFrame
          title="Rainfall forecast"
          subtitle="Millimetres per day across the next week"
          labelKey="short"
          labelHeader="Day"
          rows={weatherForecast}
          series={[{ key: 'rain', label: 'Rainfall', color: SERIES_HEX[3], format: (n) => `${n}mm` }]}
        >
          <BarSeriesChart
            data={weatherForecast}
            labelKey="short"
            height={250}
            yFormat={(n) => `${n}mm`}
            series={[{ key: 'rain', label: 'Rainfall', color: SERIES_HEX[3], format: (n) => `${n}mm` }]}
            refLines={[{ y: 50, label: 'Heavy-rain threshold', color: '#D03B3B' }]}
          />
        </ChartFrame>

        <ChartFrame
          title="Modelled footfall index"
          subtitle="100 is a normal day. Below 70 triggers the delivery push."
          labelKey="short"
          labelHeader="Day"
          rows={weatherForecast}
          series={[{ key: 'footfallIndex', label: 'Footfall index', color: SERIES_HEX[0], format: (n) => String(n) }]}
        >
          <TrendChart
            data={weatherForecast}
            labelKey="short"
            height={250}
            yFormat={(n) => String(n)}
            series={[{ key: 'footfallIndex', label: 'Footfall index', color: SERIES_HEX[0], format: (n) => String(n) }]}
            refLines={[{ y: 100, label: 'Normal day', color: '#8C8CA6' }]}
          />
        </ChartFrame>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader
            title="What to do about it"
            subtitle="Three actions, ranked by modelled recovery"
            icon={<Sparkles className="h-4 w-4" />}
          />
          <CardBody className="space-y-3 pt-0">
            {weatherImpact.actions.map((a, i) => (
              <InsightCard
                key={a.title}
                eyebrow={`Action ${i + 1}`}
                title={a.title}
                body={a.detail}
                metric={`+${inrCompact(a.impact)}`}
                metricLabel="recovered"
                tone={i === 0 ? 'brand' : 'teal'}
              />
            ))}
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-grow-200 bg-grow-50/60 p-4">
              <span className="text-[13px] text-ink-muted">Total recoverable of the ₹46,800 exposure</span>
              <span className="text-[18px] font-bold num" style={{ color: 'var(--success-text)' }}>
                +{inr(weatherImpact.actions.reduce((a, x) => a + x.impact, 0))}
              </span>
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Rain-day history"
            subtitle={`Correlation ${weatherImpact.correlation} across 22 events`}
          />
          <CardBody className="px-0 pt-0 sm:px-0">
            <DataTable
              columns={rainColumns}
              rows={weatherImpact.historicalRainDays}
              rowKey={(r) => r.event}
              caption="Historical heavy-rain trading days"
              dense
            />
            <div className="px-5 pt-4 sm:px-6">
              <SectionLabel>Why we trust this</SectionLabel>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted text-pretty">
                {weatherImpact.correlationNote}
              </p>
              <ButtonLink to="/app/restocking" size="sm" variant="outline" className="mt-4 w-full">
                Adjust the fresh-produce indent
              </ButtonLink>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
