import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { ArrowLeft, Quote, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react'
import { Logo } from './Logo'

/**
 * Split auth surface: form on the left, a live product proof panel on the
 * right. The right panel uses real figures from the demo dataset so the
 * first screen already demonstrates the product's premise.
 */
export function AuthLayout({
  children,
  title,
  subtitle,
  footer,
  backTo = '/',
  backLabel = 'Back to site',
}: {
  children: ReactNode
  title: string
  subtitle: string
  footer?: ReactNode
  backTo?: string
  backLabel?: string
}) {
  return (
    <div className="flex min-h-[100dvh] bg-canvas">
      <div className="flex w-full flex-col px-5 py-6 sm:px-10 lg:w-[54%] lg:px-16">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="FinPulse AI home">
            <Logo size={30} />
          </Link>
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:bg-black/[0.04] hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            {backLabel}
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[400px]"
          >
            <h1 className="text-[28px] font-bold tracking-[-0.032em] text-ink text-balance">{title}</h1>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-muted text-pretty">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer ? <div className="mt-6">{footer}</div> : null}
          </motion.div>
        </div>

        <p className="text-center text-[12px] text-ink-soft lg:text-left">
          © 2026 FinPulse AI · Manage Today. Predict Tomorrow.
        </p>
      </div>

      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-teal-700 lg:block lg:w-[46%]">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div
          aria-hidden
          className="absolute -right-24 top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -left-16 bottom-16 h-72 w-72 rounded-full bg-teal-300/20 blur-3xl"
        />

        <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              Live demo dataset loaded
            </span>
            <h2 className="mt-7 max-w-md text-[34px] font-bold leading-[1.12] tracking-[-0.035em] text-white text-balance">
              The cash gap you cannot see is the one that closes the shop.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/75 text-pretty">
              FinPulse projects six months of cash flow, scores every risk against your operating
              floor, and explains exactly which drivers produced the number.
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-white/70">
                <TrendingUp className="h-4 w-4" aria-hidden />
                <span className="text-[11px] font-bold uppercase tracking-[0.07em]">
                  From the demo business
                </span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-4">
                {[
                  { v: '₹1.15L', l: 'shortfall caught' },
                  { v: '38 days', l: 'of lead time' },
                  { v: '87%', l: 'model confidence' },
                ].map((s) => (
                  <div key={s.l}>
                    <p className="text-[19px] font-bold tracking-[-0.025em] text-white num">{s.v}</p>
                    <p className="mt-0.5 text-[11.5px] leading-tight text-white/60">{s.l}</p>
                  </div>
                ))}
              </div>
            </div>

            <figure className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-xl">
              <Quote className="h-5 w-5 text-white/40" aria-hidden />
              <blockquote className="mt-2.5 text-[14px] leading-relaxed text-white/90 text-pretty">
                The September warning came six weeks before I would have noticed it myself. I split
                the supplier payment and never touched my overdraft.
              </blockquote>
              <figcaption className="mt-3 text-[12px] text-white/60">
                Ravi Kumar · Ravi Grocery Store, Coimbatore
              </figcaption>
            </figure>

            <p className="flex items-center gap-2 text-[12px] text-white/55">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              Encrypted in transit and at rest · Hosted in the Mumbai region
            </p>
          </div>
        </div>
      </aside>
    </div>
  )
}
