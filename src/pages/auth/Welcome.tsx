import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Bot, Check, Database, LineChart, ShieldCheck, Sparkles } from 'lucide-react'
import { Logo } from '../../components/layout/Logo'
import { Button, ButtonLink } from '../../components/ui/Button'
import { useApp } from '../../store/useApp'
import { cn } from '../../lib/utils'

const TASKS = [
  { icon: Database, label: 'Importing 26 months of transaction history', detail: '18,204 invoices · 2,846 daily closes' },
  { icon: Sparkles, label: 'Enriching with weather, festival and market feeds', detail: '4 external sources connected' },
  { icon: LineChart, label: 'Training your 6-month cash flow model', detail: 'Backtest MAPE 6.4% across 8 folds' },
  { icon: ShieldCheck, label: 'Scanning for financial risks', detail: '6 exposures found · 1 critical' },
  { icon: Bot, label: 'Priming your AI copilot', detail: 'Ready to answer questions about your business' },
]

export default function Welcome() {
  const navigate = useNavigate()
  const { session, completeOnboarding } = useApp()
  const [done, setDone] = useState(0)

  useEffect(() => {
    completeOnboarding()
  }, [completeOnboarding])

  useEffect(() => {
    if (done >= TASKS.length) return
    const t = setTimeout(() => setDone((d) => d + 1), done === 0 ? 600 : 750)
    return () => clearTimeout(t)
  }, [done])

  const ready = done >= TASKS.length

  return (
    <div className="flex min-h-[100dvh] flex-col bg-canvas">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-[500px] bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(124,77,255,0.16),transparent)]"
      />

      <div className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-5 py-12">
        <div className="flex justify-center">
          <Logo size={34} />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 text-center"
        >
          <h1 className="text-[30px] font-bold tracking-[-0.035em] text-ink text-balance sm:text-[36px]">
            {ready ? `You're all set, ${session.name.split(' ')[0]}` : 'Setting up your financial brain'}
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-ink-muted text-pretty">
            {ready
              ? 'Your forecast, risk register and copilot are live. One critical risk is already waiting for a decision.'
              : `We are building the models for ${session.businessName}. This takes a few seconds.`}
          </p>
        </motion.div>

        <div className="mt-10 rounded-3xl border border-white/70 bg-white/85 p-2 shadow-card backdrop-blur-xl">
          <ul>
            {TASKS.map((t, i) => {
              const complete = i < done
              const active = i === done
              return (
                <li
                  key={t.label}
                  className={cn(
                    'flex items-center gap-3.5 rounded-2xl px-4 py-3.5 transition-colors duration-300',
                    active && 'bg-brand-50/60',
                  )}
                >
                  <span
                    className={cn(
                      'grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors duration-300',
                      complete ? 'bg-grow-100 text-grow-700' : active ? 'bg-brand-100 text-brand-700' : 'bg-line text-ink-faint',
                    )}
                  >
                    {complete ? (
                      <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                        <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
                      </motion.span>
                    ) : (
                      <t.icon className={cn('h-4 w-4', active && 'animate-pulse')} aria-hidden />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        'block text-[13.5px] font-semibold transition-colors',
                        complete || active ? 'text-ink' : 'text-ink-faint',
                      )}
                    >
                      {t.label}
                    </span>
                    <span className="mt-0.5 block text-[12px] text-ink-soft">
                      {complete || active ? t.detail : 'Queued'}
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>

        <motion.div
          animate={{ opacity: ready ? 1 : 0.4 }}
          className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
        >
          <Button
            size="lg"
            disabled={!ready}
            onClick={() => navigate('/app')}
            iconRight={<ArrowRight className="h-4 w-4" />}
            className="w-full sm:w-auto"
          >
            Go to dashboard
          </Button>
          <ButtonLink
            to="/app/copilot"
            size="lg"
            variant="outline"
            icon={<Bot className="h-4 w-4" />}
            className={cn('w-full sm:w-auto', !ready && 'pointer-events-none')}
          >
            Ask the copilot first
          </ButtonLink>
        </motion.div>
      </div>
    </div>
  )
}
