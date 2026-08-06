import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bot,
  Brain,
  CalendarHeart,
  Check,
  CloudRain,
  Database,
  Gauge,
  Landmark,
  LineChart,
  Mail,
  MapPin,
  Menu,
  Mic,
  Package,
  Phone,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wifi,
  X,
  Zap,
} from 'lucide-react'
import { GithubIcon, Logo } from '../../components/layout/Logo'
import { ButtonLink } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Accordion } from '../../components/ui/Accordion'
import { AnimatedNumber } from '../../components/ui/AnimatedNumber'
import { FloatingInsight, ProductPreview } from '../../components/marketing/ProductPreview'
import { faqs } from '../../data/system'
import { links } from '../../config/links'
import { cn } from '../../lib/utils'

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how' },
  { label: 'Product', href: '#product' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
]

function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled ? 'border-b border-line/70 bg-canvas/80 backdrop-blur-xl' : 'bg-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:h-[72px]">
        <Link to="/" aria-label="FinPulse AI home">
          <Logo size={30} />
        </Link>

        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-[13.5px] font-medium text-ink-muted transition-colors hover:bg-black/[0.04] hover:text-ink"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <ButtonLink to="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
            Sign in
          </ButtonLink>
          <ButtonLink to="/login" size="sm" iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
            Live Demo
          </ButtonLink>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid h-9 w-9 place-items-center rounded-xl text-ink-muted hover:bg-black/[0.04] md:hidden"
          >
            {open ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-line bg-canvas/95 px-5 py-3 backdrop-blur-xl md:hidden">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-[14px] font-medium text-ink-muted hover:bg-black/[0.04]"
            >
              {l.label}
            </a>
          ))}
        </div>
      ) : null}
    </header>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden pb-16 pt-28 sm:pt-36">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-14rem] h-[36rem] w-[64rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(124,77,255,0.20),transparent)]" />
        <div className="absolute right-[-8rem] top-[6rem] h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(closest-side,rgba(13,148,136,0.16),transparent)]" />
        <div className="absolute left-[-6rem] top-[18rem] h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(closest-side,rgba(22,163,74,0.12),transparent)]" />
        <div
          className="grid-fade absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(11,11,20,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,11,20,0.045) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />
      </div>

      <div className="mx-auto max-w-6xl px-5">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/70 px-3 py-1.5 text-[12.5px] font-semibold text-brand-700 shadow-[0_1px_2px_rgba(16,16,40,0.04)] backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            Predictive financial intelligence for small business
          </span>

          <h1 className="mt-6 text-[40px] font-bold leading-[1.05] tracking-[-0.04em] text-ink text-balance sm:text-[58px]">
            Manage today.{' '}
            <span className="bg-gradient-to-r from-brand-600 via-brand-500 to-teal-500 bg-clip-text text-transparent">
              Predict tomorrow.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-[16px] leading-relaxed text-ink-muted text-pretty sm:text-[17.5px]">
            Bookkeeping tells you what already happened. FinPulse forecasts six months of cash flow,
            flags the risks a month before they land, and gives every small business an AI financial
            copilot that explains its reasoning.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink to="/login" size="lg" iconRight={<ArrowRight className="h-4 w-4" />}>
              Open live demo
            </ButtonLink>
            <ButtonLink
              href={links.video}
              target="_blank"
              rel="noreferrer noopener"
              size="lg"
              variant="outline"
              icon={<PlayCircle className="h-4 w-4" />}
            >
              Watch 3-min demo
            </ButtonLink>
          </div>

          <p className="mt-4 text-[12.5px] text-ink-soft">
            No signup required · Loaded with a real grocery business dataset
          </p>
        </motion.div>

        <div className="relative mt-14">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProductPreview />
          </motion.div>
          <FloatingInsight delay={0.7} className="absolute -left-4 bottom-16 hidden xl:block" />
        </div>

        <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-10 sm:grid-cols-4">
          {[
            { value: 6.4, suffix: '%', label: 'Forecast error (MAPE)', prefix: '' },
            { value: 31, suffix: ' days', label: 'Average risk lead time', prefix: '' },
            { value: 26, suffix: ' months', label: 'Of history modelled', prefix: '' },
            { value: 3, suffix: '', label: 'Languages, voice-first', prefix: '' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-[28px] font-bold tracking-[-0.03em] text-ink">
                <AnimatedNumber value={s.value} format={(n) => `${s.prefix}${n.toFixed(s.value % 1 ? 1 : 0)}${s.suffix}`} />
              </p>
              <p className="mt-1 text-[12.5px] text-ink-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const FEATURES = [
  {
    icon: LineChart,
    title: '6-month cash flow prediction',
    body: 'A gradient-boosted model blended with seasonal decomposition projects net cash month by month, with a P10–P90 band so you plan against a range, not a guess.',
    tint: 'from-brand-500 to-brand-700',
  },
  {
    icon: AlertTriangle,
    title: 'Risk early-warning engine',
    body: 'Cash shortfalls, credit concentration, stock-outs and EMI coverage are scored continuously and surfaced an average of 31 days before impact.',
    tint: 'from-[#E34948] to-[#B02F2E]',
  },
  {
    icon: Landmark,
    title: 'Loan-aware intelligence',
    body: 'Every forecast knows your EMI calendar. Coverage ratios, repayment impact and borrowing headroom are modelled into the cash position, not bolted on after.',
    tint: 'from-[#2A78D6] to-[#1A4E8F]',
  },
  {
    icon: Package,
    title: 'Smart restocking',
    body: 'Per-SKU demand forecasting turns velocity, seasonality, weather and commodity prices into a ranked purchase order with expected profit on each line.',
    tint: 'from-teal-500 to-teal-700',
  },
  {
    icon: CloudRain,
    title: 'Weather intelligence',
    body: 'IMD forecasts are correlated against your own trading history — a 0.71 rain-to-revenue correlation becomes a concrete indent adjustment.',
    tint: 'from-[#5598E7] to-[#2A78D6]',
  },
  {
    icon: CalendarHeart,
    title: 'Festival intelligence',
    body: 'The regional festival calendar, weighted by what actually sold last year, produces a stock plan and a revenue projection weeks ahead of each event.',
    tint: 'from-[#EB6834] to-[#B94A1E]',
  },
  {
    icon: TrendingUp,
    title: 'Market intelligence',
    body: 'Commodity price feeds and supplier trend indices tell you when to buy forward, when to hold a shelf price, and what a price move costs you.',
    tint: 'from-[#EDA100] to-[#B87A00]',
  },
  {
    icon: Bot,
    title: 'AI business copilot',
    body: 'Ask in plain language. Answers come back with the numbers, the chart, the sources and a confidence score — never a bare assertion.',
    tint: 'from-brand-600 to-teal-600',
  },
  {
    icon: Gauge,
    title: 'Business health score',
    body: 'Five weighted pillars — cash, inventory, debt, growth and credit — roll into a single score benchmarked against comparable regional businesses.',
    tint: 'from-grow-500 to-grow-700',
  },
  {
    icon: Zap,
    title: 'What-if simulator',
    body: 'Move sales, costs, a new loan or festival demand and watch the six-month forecast, health score and runway recompute instantly.',
    tint: 'from-[#E87BA4] to-[#C24A75]',
  },
  {
    icon: Mic,
    title: 'Voice assistant',
    body: 'Tamil, Hindi and English, with code-switching handled mid-sentence — because that is how shop owners actually speak.',
    tint: 'from-[#8A62FA] to-[#5326CE]',
  },
  {
    icon: Brain,
    title: 'Explainable by default',
    body: 'Every prediction and recommendation ships its drivers, their weights and a confidence figure. Disagree with a driver and the model reweights.',
    tint: 'from-ink to-[#3A3A55]',
  },
]

function Features() {
  return (
    <section id="features" className="scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHead
          eyebrow="Core innovations"
          title="Twelve capabilities, one financial brain"
          body="Each module is useful alone. Together they compound — the restocking engine reads the festival calendar, the risk engine reads the loan schedule, and the copilot reads all of it."
        />

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.article
              key={f.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: (i % 3) * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="group relative overflow-hidden rounded-3xl border border-white/70 bg-white/70 p-6 shadow-card backdrop-blur-xl transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <span
                className={cn(
                  'grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-[0_8px_20px_-8px_rgba(16,16,40,0.5)]',
                  f.tint,
                )}
              >
                <f.icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-[16px] font-semibold tracking-[-0.015em] text-ink">{f.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted text-pretty">{f.body}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

const PIPELINE = [
  {
    icon: Database,
    step: '01',
    title: 'Ingest',
    body: 'Sales, expenses, stock movement, credit ledger and loan schedule stream in from billing — or import from Tally, Vyapar and Marg.',
    detail: '18,204 invoices · 2,846 daily closes',
  },
  {
    icon: CloudRain,
    step: '02',
    title: 'Enrich',
    body: 'External signals join the ledger: IMD rainfall, the Tamil Nadu festival calendar, Agmarknet commodity indices and supplier reliability.',
    detail: '4 external feeds · refreshed daily',
  },
  {
    icon: Brain,
    step: '03',
    title: 'Model',
    body: 'Gradient-boosted regression blended with a seasonal baseline produces per-SKU demand and a monthly cash projection with a confidence band.',
    detail: '6.4% MAPE · 8-fold backtest',
  },
  {
    icon: ShieldCheck,
    step: '04',
    title: 'Detect',
    body: 'The risk engine scores the projection against your operating floor, EMI calendar and receivables ageing, ranking exposures by probability × impact.',
    detail: '31-day average lead time',
  },
  {
    icon: Sparkles,
    step: '05',
    title: 'Recommend',
    body: 'Each risk resolves into concrete actions with a rupee impact, an effort estimate and the drivers that produced it — reviewable, not automatic.',
    detail: 'Every output is explainable',
  },
]

function Workflow() {
  return (
    <section id="how" className="scroll-mt-24 bg-white/50 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHead
          eyebrow="The AI workflow"
          title="From till roll to decision, in five stages"
          body="Nothing about the pipeline is a black box. Each stage is inspectable in the product, and every number the model produces carries its provenance."
        />

        <ol className="mt-14 grid gap-4 lg:grid-cols-5">
          {PIPELINE.map((s, i) => (
            <motion.li
              key={s.step}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-3xl border border-white/70 bg-white/80 p-5 shadow-card backdrop-blur-xl"
            >
              {i < PIPELINE.length - 1 ? (
                <span
                  aria-hidden
                  className="absolute right-[-10px] top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-ink-faint lg:grid"
                >
                  <ArrowRight className="h-3 w-3" />
                </span>
              ) : null}
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                  <s.icon className="h-[18px] w-[18px]" aria-hidden />
                </span>
                <span className="text-[11px] font-bold tracking-[0.08em] text-ink-faint num">{s.step}</span>
              </div>
              <h3 className="mt-3.5 text-[15px] font-semibold tracking-[-0.01em] text-ink">{s.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted text-pretty">{s.body}</p>
              <p className="mt-3 border-t border-line-soft pt-2.5 text-[11.5px] font-medium text-brand-700">
                {s.detail}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}

const BENEFITS = [
  {
    metric: '₹1.15L',
    label: 'shortfall caught 38 days early',
    body: 'The September cash pinch in the demo dataset is flagged in early August, while three mitigations are still available.',
  },
  {
    metric: '₹68,400',
    label: 'of stock-outs averted',
    body: 'Six SKUs below reorder point resolve into one consolidated purchase order, ranked by expected profit.',
  },
  {
    metric: '9 days',
    label: 'cut from collection cycle',
    body: 'Receivables ageing plus staged reminders pull the average collection period from 24 days toward the 15-day target.',
  },
  {
    metric: '30 days',
    label: 'of offline operation',
    body: 'Billing, expenses and stock keep working without a connection. Records queue locally and reconcile on reconnect.',
  },
]

function Benefits() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHead
              align="left"
              eyebrow="Why it matters"
              title="Small businesses do not fail from bad bookkeeping"
              body="They fail from a cash gap nobody saw coming, stock bought at the wrong moment, or credit extended one week too long. FinPulse exists to make those three things visible early enough to act on."
            />
            <ul className="mt-8 space-y-3.5">
              {[
                'Every prediction carries drivers, weights and a confidence figure',
                'Risks arrive with mitigations attached, not just an alert',
                'Built for Indian retail — GST, UPI, festival cycles, monsoon, credit books',
                'Voice-first in Tamil, Hindi and English for owners who do not type',
              ].map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-grow-100 text-grow-700">
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                  </span>
                  <span className="text-[14px] leading-relaxed text-ink-muted text-pretty">{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {BENEFITS.map((b, i) => (
              <motion.div
                key={b.label}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-card backdrop-blur-xl"
              >
                <p className="text-[26px] font-bold tracking-[-0.03em] text-brand-600">{b.metric}</p>
                <p className="mt-1 text-[13px] font-semibold text-ink">{b.label}</p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted text-pretty">{b.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const SCREENS = [
  {
    title: 'AI Dashboard',
    body: 'Today’s trading, the health score, live risks and the six-month projection in one view.',
    to: '/app',
    icon: Gauge,
  },
  {
    title: 'Prediction Center',
    body: 'Six months of cash flow with a confidence band, month-by-month drivers and a plain-language narrative.',
    to: '/app/forecast',
    icon: LineChart,
  },
  {
    title: 'Risk Engine',
    body: 'Every exposure scored by probability and impact, plotted on a timeline with mitigations attached.',
    to: '/app/risk',
    icon: AlertTriangle,
  },
  {
    title: 'AI Copilot',
    body: 'Conversational analysis with charts, sources and confidence on every answer.',
    to: '/app/copilot',
    icon: Bot,
  },
  {
    title: 'Smart Restocking',
    body: 'A ranked purchase plan with expected profit, supplier and lead time per line.',
    to: '/app/restocking',
    icon: Package,
  },
  {
    title: 'What-If Simulator',
    body: 'Move five levers and watch the forecast, runway and health score recompute live.',
    to: '/app/simulator',
    icon: Zap,
  },
]

function Screens() {
  return (
    <section id="product" className="scroll-mt-24 bg-white/50 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHead
          eyebrow="Inside the product"
          title="Every module, working on real numbers"
          body="Explore any screen below with a full year of trading data from a Coimbatore grocery store already loaded."
        />

        <div className="mt-12">
          <ProductPreview />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SCREENS.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 3) * 0.06, duration: 0.45 }}
            >
              <Link
                to={s.to}
                className="group flex h-full items-start gap-3.5 rounded-3xl border border-white/70 bg-white/80 p-5 shadow-card backdrop-blur-xl transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                  <s.icon className="h-[18px] w-[18px]" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-[14.5px] font-semibold tracking-[-0.01em] text-ink">
                    {s.title}
                    <ArrowRight className="h-3.5 w-3.5 translate-x-0 text-ink-faint transition-transform duration-300 group-hover:translate-x-1 group-hover:text-brand-600" />
                  </span>
                  <span className="mt-1.5 block text-[13px] leading-relaxed text-ink-muted text-pretty">
                    {s.body}
                  </span>
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

const TESTIMONIALS = [
  {
    quote:
      'The September warning came six weeks before I would have noticed it myself. I split the supplier payment and never touched my overdraft. That single alert paid for the year.',
    name: 'Ravi Kumar',
    role: 'Owner, Ravi Grocery Store',
    place: 'Coimbatore',
  },
  {
    quote:
      'I used to guess the Deepavali order from memory. Now I get a list with quantities and the profit on each line. Last festival I sold out of nothing and wrote off nothing.',
    name: 'Fathima Beevi',
    role: 'Owner, New Crescent Stores',
    place: 'Tiruchirappalli',
  },
  {
    quote:
      'My accountant sends me last month. FinPulse sends me next quarter. I stopped taking a working-capital loan I did not actually need.',
    name: 'Harish Nair',
    role: 'Partner, Nair Traders',
    place: 'Kochi',
  },
  {
    quote:
      'I speak to it in Tamil while I am at the counter. It tells me who has not paid and how much stock is left. My father uses it too, and he has never used an app before.',
    name: 'Divya Selvam',
    role: 'Owner, Selvam Provisions',
    place: 'Madurai',
  },
]

function Testimonials() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHead
          eyebrow="From the pilot"
          title="Built with shop owners, not for them"
          body="FinPulse was designed alongside twelve retailers across Tamil Nadu and Kerala. These are their words from the pilot programme."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 2) * 0.08, duration: 0.5 }}
              className="flex flex-col rounded-3xl border border-white/70 bg-white/80 p-6 shadow-card backdrop-blur-xl"
            >
              <blockquote className="flex-1 text-[15px] leading-relaxed text-ink text-pretty">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-line-soft pt-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-100 text-[13px] font-semibold text-brand-700">
                  {t.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13.5px] font-semibold text-ink">{t.name}</span>
                  <span className="block truncate text-[12px] text-ink-soft">
                    {t.role} · {t.place}
                  </span>
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  )
}

const PLANS = [
  {
    name: 'Starter',
    price: '₹0',
    cadence: 'forever',
    tagline: 'For a single outlet finding its feet.',
    features: [
      'Unlimited billing & GST invoices',
      'Expense and inventory tracking',
      '3 months of history',
      '30-day cash flow outlook',
      'Offline mode',
    ],
    cta: 'Start free',
    featured: false,
  },
  {
    name: 'Growth',
    price: '₹899',
    cadence: 'per month',
    tagline: 'The full predictive stack for a growing shop.',
    features: [
      'Everything in Starter',
      'Full 6-month forecast with confidence bands',
      'Risk early-warning engine',
      'AI copilot & what-if simulator',
      'Weather, festival & market intelligence',
      'Voice assistant in 3 languages',
    ],
    cta: 'Open live demo',
    featured: true,
  },
  {
    name: 'Scale',
    price: '₹2,499',
    cadence: 'per month',
    tagline: 'Multi-outlet businesses and distributors.',
    features: [
      'Everything in Growth',
      'Up to 10 outlets with consolidated reporting',
      'Per-outlet health scores & benchmarking',
      'API access and webhook events',
      'Dedicated onboarding & priority support',
    ],
    cta: 'Talk to us',
    featured: false,
  },
]

function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-24 bg-white/50 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHead
          eyebrow="Pricing"
          title="Priced for a shop, not an enterprise"
          body="Every tier includes GST invoicing, offline mode and unlimited users on a single outlet. No card required to start."
        />

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {PLANS.map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              className={cn(
                'relative flex flex-col rounded-3xl p-6 shadow-card backdrop-blur-xl',
                p.featured
                  ? 'border border-brand-200 bg-gradient-to-b from-brand-600 to-brand-800 text-white shadow-glow'
                  : 'border border-white/70 bg-white/80',
              )}
            >
              {p.featured ? (
                <span className="absolute right-5 top-5 rounded-full bg-white/20 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-white">
                  Most popular
                </span>
              ) : null}
              <h3
                className={cn(
                  'text-[15px] font-semibold tracking-[-0.01em]',
                  p.featured ? 'text-white' : 'text-ink',
                )}
              >
                {p.name}
              </h3>
              <p className={cn('mt-1 text-[13px]', p.featured ? 'text-white/70' : 'text-ink-muted')}>
                {p.tagline}
              </p>
              <p className="mt-5 flex items-baseline gap-1.5">
                <span
                  className={cn(
                    'text-[36px] font-bold tracking-[-0.035em]',
                    p.featured ? 'text-white' : 'text-ink',
                  )}
                >
                  {p.price}
                </span>
                <span className={cn('text-[13px]', p.featured ? 'text-white/60' : 'text-ink-soft')}>
                  {p.cadence}
                </span>
              </p>

              <ul className="mt-6 flex-1 space-y-2.5">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check
                      className={cn(
                        'mt-0.5 h-3.5 w-3.5 shrink-0',
                        p.featured ? 'text-white/80' : 'text-grow-500',
                      )}
                      strokeWidth={3}
                      aria-hidden
                    />
                    <span
                      className={cn(
                        'text-[13px] leading-relaxed',
                        p.featured ? 'text-white/85' : 'text-ink-muted',
                      )}
                    >
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              <ButtonLink
                to="/login"
                size="lg"
                variant={p.featured ? 'outline' : 'secondary'}
                className={cn('mt-7 w-full', p.featured && 'border-transparent bg-white text-brand-700 hover:bg-white/90')}
              >
                {p.cta}
              </ButtonLink>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-5">
        <SectionHead eyebrow="Questions" title="Frequently asked" body="" />
        <div className="mt-10 rounded-3xl border border-white/70 bg-white/80 px-6 shadow-card backdrop-blur-xl">
          <Accordion items={faqs.map((f) => ({ question: f.question, answer: f.answer }))} />
        </div>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" className="scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <div className="relative overflow-hidden rounded-[32px] border border-brand-200/60 bg-gradient-to-br from-brand-700 via-brand-600 to-teal-700 px-6 py-14 text-center shadow-glow sm:px-14">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.35) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
            }}
          />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-[30px] font-bold leading-[1.1] tracking-[-0.035em] text-white text-balance sm:text-[40px]">
              See your own numbers six months ahead
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15.5px] leading-relaxed text-white/80 text-pretty">
              Open the live demo loaded with a real grocery business, or reach out and we will run
              your last twelve months through the model.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink
                to="/login"
                size="lg"
                className="border-transparent bg-white text-brand-700 shadow-none hover:bg-white/90"
                iconRight={<ArrowRight className="h-4 w-4" />}
              >
                Open live demo
              </ButtonLink>
              <ButtonLink
                href={`mailto:${links.contactEmail}`}
                size="lg"
                variant="outline"
                className="border-white/35 bg-white/10 text-white hover:border-white/60 hover:bg-white/20"
                icon={<Mail className="h-4 w-4" />}
              >
                Talk to the team
              </ButtonLink>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-white/20 pt-8 text-[13px] text-white/75">
              <span className="inline-flex items-center gap-2">
                <Mail className="h-3.5 w-3.5" aria-hidden /> {links.contactEmail}
              </span>
              <span className="inline-flex items-center gap-2">
                <Phone className="h-3.5 w-3.5" aria-hidden /> {links.contactPhone}
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5" aria-hidden /> Coimbatore, Tamil Nadu
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const columns = [
    {
      title: 'Product',
      items: [
        { label: 'Dashboard', to: '/app' },
        { label: 'Cash flow forecast', to: '/app/forecast' },
        { label: 'Risk engine', to: '/app/risk' },
        { label: 'AI copilot', to: '/app/copilot' },
        { label: 'What-if simulator', to: '/app/simulator' },
      ],
    },
    {
      title: 'Intelligence',
      items: [
        { label: 'Smart restocking', to: '/app/restocking' },
        { label: 'Market prices', to: '/app/market' },
        { label: 'Weather impact', to: '/app/weather' },
        { label: 'Festival demand', to: '/app/festival' },
        { label: 'Health score', to: '/app/health' },
      ],
    },
    {
      title: 'Company',
      items: [
        { label: 'Features', to: '/#features' },
        { label: 'Pricing', to: '/#pricing' },
        { label: 'FAQ', to: '/#faq' },
        { label: 'Contact', to: '/#contact' },
        { label: 'Help center', to: '/app/help' },
      ],
    },
  ]

  return (
    <footer className="border-t border-line bg-white/60 py-14">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo size={32} showTagline />
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-ink-muted text-pretty">
              Predictive financial intelligence for the twelve million small businesses that run
              India’s high streets.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <a
                href={links.github}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="GitHub repository"
                className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-white text-ink-muted transition-colors hover:border-brand-200 hover:text-ink"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
              <a
                href={links.docs}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Documentation"
                className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-white text-ink-muted transition-colors hover:border-brand-200 hover:text-ink"
              >
                <BookOpen className="h-4 w-4" />
              </a>
              <a
                href={links.video}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Demo video"
                className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-white text-ink-muted transition-colors hover:border-brand-200 hover:text-ink"
              >
                <PlayCircle className="h-4 w-4" />
              </a>
            </div>
          </div>

          {columns.map((c) => (
            <div key={c.title}>
              <p className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-ink-soft">{c.title}</p>
              <ul className="mt-3.5 space-y-2.5">
                {c.items.map((i) => (
                  <li key={i.label}>
                    <Link
                      to={i.to}
                      className="text-[13px] text-ink-muted transition-colors hover:text-ink"
                    >
                      {i.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 sm:flex-row">
          <p className="text-[12.5px] text-ink-soft">
            © 2026 FinPulse AI · Built for small businesses in India
          </p>
          <div className="flex items-center gap-4 text-[12.5px] text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Encrypted · Mumbai region
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wifi className="h-3.5 w-3.5" aria-hidden /> Offline-first
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}

function SectionHead({
  eyebrow,
  title,
  body,
  align = 'center',
}: {
  eyebrow: string
  title: string
  body?: string
  align?: 'center' | 'left'
}) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      <Badge tone="brand">{eyebrow}</Badge>
      <h2 className="mt-4 text-[30px] font-bold leading-[1.12] tracking-[-0.035em] text-ink text-balance sm:text-[38px]">
        {title}
      </h2>
      {body ? (
        <p className="mt-4 text-[15.5px] leading-relaxed text-ink-muted text-pretty">{body}</p>
      ) : null}
    </div>
  )
}

export default function Landing() {
  useEffect(() => {
    document.title = 'FinPulse AI — Manage Today. Predict Tomorrow.'
  }, [])

  return (
    <div className="min-h-screen bg-canvas">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Features />
        <Workflow />
        <Benefits />
        <Screens />
        <Testimonials />
        <Pricing />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
