import { motion } from 'framer-motion'
import { AlertTriangle, ArrowUpRight, Bot, Sparkles, TrendingUp } from 'lucide-react'
import { Sparkline, TrendChart } from '../charts/Charts'
import { ScoreGauge } from '../charts/Charts'
import { cashFlowForecast } from '../../data/forecast'
import { dailySales, healthScore, today } from '../../data/business'
import { SERIES_HEX } from '../../lib/viz'
import { cn, inr, inrCompact } from '../../lib/utils'
import { Dot } from '../ui/Badge'

const forecastRows = cashFlowForecast.map((r) => ({
  month: r.month,
  net: r.actual ?? r.predicted,
}))

/**
 * A real, data-backed miniature of the product used across the landing page.
 * Rendering the actual components — not a screenshot — keeps the marketing
 * surface honest and always in sync with the app.
 */
export function ProductPreview({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[26px] border border-white/80 bg-white/85 shadow-[0_40px_100px_-30px_rgba(16,16,40,0.4)] backdrop-blur-2xl',
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-line/80 bg-white/70 px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        </span>
        <span className="mx-auto rounded-md bg-canvas px-2.5 py-1 text-[10.5px] font-medium text-ink-soft">
          app.finpulse.ai/dashboard
        </span>
      </div>

      <div className="grid gap-3 bg-canvas/70 p-3 sm:p-4 lg:grid-cols-5">
        {/* KPI strip */}
        <div className="grid grid-cols-2 gap-3 lg:col-span-5 lg:grid-cols-4">
          {[
            { label: "Today's sales", value: inr(today.sales), delta: '+12.4%', trend: dailySales.slice(-12).map((d) => d.sales), color: SERIES_HEX[0] },
            { label: 'Cash balance', value: inr(today.cashBalance), delta: '+7.4%', trend: [3.08, 2.91, 3.37, 3.15, 3.42].map((v) => v * 1e5), color: SERIES_HEX[1] },
            { label: "Today's profit", value: inr(today.profit), delta: '−21.6%', trend: dailySales.slice(-12).map((d) => d.sales - d.expenses), color: SERIES_HEX[5] },
            { label: 'Health score', value: '72 / 100', delta: '+4 pts', trend: healthScore.history.map((h) => h.score), color: SERIES_HEX[3] },
          ].map((kpi, i) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.06 * i, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl border border-white/80 bg-white p-3 shadow-[0_1px_2px_rgba(16,16,40,0.04)]"
            >
              <p className="text-[10.5px] font-medium text-ink-soft">{kpi.label}</p>
              <p className="mt-1 text-[17px] font-bold tracking-[-0.02em] text-ink">{kpi.value}</p>
              <div className="mt-1.5 flex items-end justify-between gap-2">
                <span className="text-[10.5px] font-semibold text-ink-soft num">{kpi.delta}</span>
                <div className="w-16">
                  <Sparkline data={kpi.trend} color={kpi.color} height={22} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="rounded-2xl border border-white/80 bg-white p-3.5 lg:col-span-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[12.5px] font-semibold text-ink">6-month cash flow forecast</p>
              <p className="mt-0.5 text-[10.5px] text-ink-soft">87% confidence · updated 6:00 AM</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
              <Sparkles className="h-2.5 w-2.5" aria-hidden /> AI
            </span>
          </div>
          <div className="mt-1 flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[10.5px] text-ink-muted">
              <Dot color={SERIES_HEX[0]} className="h-2 w-2" /> Net cash flow
            </span>
          </div>
          <div className="-mx-2 mt-1">
            <TrendChart
              data={forecastRows}
              labelKey="month"
              height={168}
              forecastFrom={6}
              series={[{ key: 'net', label: 'Net cash flow', color: SERIES_HEX[0], format: inrCompact }]}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:col-span-2">
          <div className="rounded-2xl border border-[#F7CFCF] bg-[#FDECEC]/70 p-3.5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-status-critical" aria-hidden />
              <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#95201F]">Critical risk</p>
            </div>
            <p className="mt-1.5 text-[12.5px] font-semibold leading-snug text-ink">
              Cash falls ₹1.15L below floor in late September
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
              78% probability · detected 38 days ahead
            </p>
          </div>

          <div className="flex-1 rounded-2xl border border-white/80 bg-white p-3.5">
            <p className="text-[12.5px] font-semibold text-ink">Business health</p>
            <div className="mt-1">
              <ScoreGauge score={healthScore.overall} size={148} band="Stable" />
            </div>
          </div>

          <div className="rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-600 to-brand-800 p-3.5 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-3.5 w-3.5" aria-hidden />
              <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-white/80">Copilot</p>
            </div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-white/90">
              “Split the Annapoorna settlement into two tranches — it recovers ₹84,500 of headroom.”
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Compact floating cards used to decorate the hero. */
export function FloatingInsight({
  className,
  delay = 0,
}: {
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'w-52 rounded-2xl border border-white/80 bg-white/90 p-3.5 shadow-lift backdrop-blur-xl',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span className="grid h-6 w-6 place-items-center rounded-lg bg-grow-100 text-grow-700">
          <TrendingUp className="h-3.5 w-3.5" aria-hidden />
        </span>
        <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Opportunity</p>
      </div>
      <p className="mt-2 text-[12.5px] font-semibold leading-snug text-ink">
        Deepavali pre-book adds ₹1.84L
      </p>
      <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600">
        Open plan <ArrowUpRight className="h-3 w-3" aria-hidden />
      </p>
    </motion.div>
  )
}
