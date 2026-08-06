import { motion } from 'framer-motion'
import { Award, Building2, Calendar, Mail, MapPin, Phone, Settings, TrendingUp } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { ButtonLink } from '../../components/ui/Button'
import { Avatar } from '../../components/ui/Avatar'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { ScoreGauge, TrendChart } from '../../components/charts/Charts'
import { useApp } from '../../store/useApp'
import { business, healthScore, monthlyHistory, team } from '../../data/business'
import { activityFeed } from '../../data/system'
import { loanSummary } from '../../data/finance'
import { inventoryStats } from '../../data/catalog'
import { creditSummary } from '../../data/people'
import { SERIES_HEX } from '../../lib/viz'
import { inr, inrCompact, longDate, timeAgo } from '../../lib/utils'

export default function Profile() {
  const { session } = useApp()
  const yearsTrading = new Date('2026-08-07').getFullYear() - new Date(business.openedOn).getFullYear()
  const ttmRevenue = monthlyHistory.reduce((a, m) => a + m.revenue, 0)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Profile"
        subtitle="Your account, the business it belongs to, and how the two have performed together."
        actions={
          <ButtonLink to="/app/settings" variant="outline" icon={<Settings className="h-4 w-4" />}>
            Edit in settings
          </ButtonLink>
        }
      />

      <Card className="overflow-hidden">
        <div className="relative h-28 bg-gradient-to-r from-brand-600 via-brand-700 to-teal-700">
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />
        </div>
        <CardBody className="pt-0">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="-mt-10 shrink-0">
              <span className="grid h-20 w-20 place-items-center rounded-3xl border-4 border-white bg-brand-100 text-[26px] font-bold text-brand-700 shadow-card">
                {session.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </span>
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <h2 className="text-[22px] font-bold tracking-[-0.028em] text-ink">{session.name}</h2>
              <p className="mt-0.5 text-[13.5px] text-ink-muted">
                Owner · {business.name} · Trading {yearsTrading} years
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2 pb-1">
              <Badge tone="brand">Growth plan</Badge>
              <Badge tone="good">Verified GSTIN</Badge>
            </div>
          </div>

          <dl className="mt-6 grid gap-4 border-t border-line-soft pt-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Mail, label: 'Email', value: session.email },
              { icon: Phone, label: 'Phone', value: business.ownerPhone },
              { icon: MapPin, label: 'Location', value: `${business.city}, ${business.state}` },
              { icon: Calendar, label: 'Trading since', value: longDate(business.openedOn) },
            ].map((d) => (
              <div key={d.label} className="flex items-start gap-3">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-black/[0.04] text-ink-soft">
                  <d.icon className="h-3.5 w-3.5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <dt className="text-[11px] text-ink-soft">{d.label}</dt>
                  <dd className="mt-0.5 truncate text-[13px] font-medium text-ink">{d.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </CardBody>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Business snapshot"
            subtitle="Everything the models read from"
            icon={<Building2 className="h-4 w-4" />}
          />
          <CardBody className="pt-0">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'TTM revenue', value: inrCompact(ttmRevenue), sub: '12 months' },
                { label: 'Stock at cost', value: inrCompact(inventoryStats.stockValue), sub: `${inventoryStats.totalSkus} SKUs` },
                { label: 'Receivables', value: inrCompact(creditSummary.totalOutstanding), sub: `${creditSummary.activeAccounts} accounts` },
                { label: 'Debt outstanding', value: inrCompact(loanSummary.totalOutstanding), sub: '2 active loans' },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-line bg-canvas/60 p-4">
                  <p className="text-[11.5px] text-ink-soft">{s.label}</p>
                  <p className="mt-1.5 text-[19px] font-bold tracking-[-0.025em] text-ink num">{s.value}</p>
                  <p className="mt-0.5 text-[11px] text-ink-soft">{s.sub}</p>
                </div>
              ))}
            </div>

            <dl className="mt-5 grid gap-x-8 gap-y-3 border-t border-line-soft pt-5 sm:grid-cols-2">
              {[
                ['Legal name', business.legalName],
                ['Business type', business.type],
                ['Category', business.category],
                ['GSTIN', business.gstin],
                ['FSSAI licence', business.fssai],
                ['Employees', String(business.employees)],
                ['Store hours', business.storeHours],
                ['Fiscal year', business.fiscalYear],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4">
                  <dt className="text-[12.5px] text-ink-muted">{k}</dt>
                  <dd className="text-right text-[12.5px] font-semibold text-ink num">{v}</dd>
                </div>
              ))}
            </dl>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Business health" subtitle="Where you sit against peers" icon={<Award className="h-4 w-4" />} />
          <CardBody className="pt-0">
            <ScoreGauge score={healthScore.overall} size={190} band={healthScore.band} />
            <div className="mt-4 rounded-2xl border border-brand-100 bg-brand-50/50 p-4">
              <p className="text-[12.5px] font-semibold text-ink">
                {healthScore.percentileVsPeers}th percentile
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-muted text-pretty">
                Among {healthScore.peerLabel}.
              </p>
            </div>
            <ButtonLink to="/app/health" size="sm" variant="outline" className="mt-4 w-full">
              Open health score
            </ButtonLink>
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartFrame
          className="lg:col-span-2"
          title="Revenue since you joined FinPulse"
          subtitle="Twelve months of trading, up 20.8% year over year"
          labelKey="month"
          labelHeader="Month"
          rows={monthlyHistory}
          series={[{ key: 'revenue', label: 'Revenue', color: SERIES_HEX[0], format: inr }]}
          action={<TrendingUp className="h-4 w-4 text-grow-500" aria-hidden />}
        >
          <TrendChart
            data={monthlyHistory}
            labelKey="month"
            height={250}
            series={[{ key: 'revenue', label: 'Revenue', color: SERIES_HEX[0], format: inr }]}
          />
        </ChartFrame>

        <Card>
          <CardHeader title="Team" subtitle={`${team.length} members with access`} />
          <CardBody className="pt-0">
            <ul className="space-y-3">
              {team.map((m, i) => (
                <motion.li
                  key={m.name}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.35 }}
                  className="flex items-center gap-3"
                >
                  <Avatar name={m.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-ink">{m.name}</span>
                    <span className="block truncate text-[11.5px] text-ink-soft">{m.role}</span>
                  </span>
                  <Badge tone={m.access === 'Full access' ? 'brand' : 'neutral'}>
                    {m.access.split(' ')[0]}
                  </Badge>
                </motion.li>
              ))}
            </ul>

            <div className="mt-5 border-t border-line-soft pt-4">
              <SectionLabel>Recent activity</SectionLabel>
              <ul className="mt-3 space-y-2.5">
                {activityFeed.slice(0, 4).map((a) => (
                  <li key={a.id}>
                    <p className="text-[12px] leading-snug text-ink-muted text-pretty">{a.action}</p>
                    <p className="mt-0.5 text-[11px] text-ink-soft">
                      {a.actor} · {timeAgo(a.time)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
