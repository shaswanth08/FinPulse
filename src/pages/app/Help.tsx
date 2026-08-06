import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Bot, BookOpen, Clock, LifeBuoy, Mail, MessageCircle, Phone, Search } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Accordion } from '../../components/ui/Accordion'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { faqs, helpArticles } from '../../data/system'
import { links } from '../../config/links'
import { cn } from '../../lib/utils'

const CATEGORIES = [
  'All',
  'Getting started',
  'AI & predictions',
  'Billing & GST',
  'Credit & collections',
  'Offline & sync',
  'Voice & languages',
]

export default function Help() {
  const { push } = useToast()
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<string | null>(helpArticles[0]!.id)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return helpArticles.filter((a) => {
      const catOk = category === 'All' || a.category === category
      const qOk = !q || a.title.toLowerCase().includes(q) || a.body.toLowerCase().includes(q)
      return catOk && qOk
    })
  }, [category, query])

  return (
    <div className="space-y-5">
      <PageHeader
        title="Help Center"
        subtitle="Guides for every module, answers to the questions people actually ask, and a way to reach a human when neither helps."
      />

      <Card className="overflow-hidden">
        <div className="relative bg-gradient-to-br from-brand-600 via-brand-700 to-teal-700 px-6 py-10 text-center sm:px-10">
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.15]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
              backgroundSize: '42px 42px',
            }}
          />
          <div className="relative mx-auto max-w-xl">
            <h2 className="text-[24px] font-bold tracking-[-0.028em] text-white text-balance">
              What do you need help with?
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-white/75 text-pretty">
              Search the guides, or ask the copilot — it can answer questions about the product as
              well as about your business.
            </p>
            <div className="mt-6">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search guides, e.g. GST filing, offline mode…"
                  aria-label="Search help articles"
                  className="h-12 w-full rounded-2xl border border-white/20 bg-white pl-11 pr-4 text-[14px] text-ink outline-none placeholder:text-ink-faint focus:ring-4 focus:ring-white/25"
                />
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card>
            <CardHeader title="Guides" subtitle={`${filtered.length} articles`} icon={<BookOpen className="h-4 w-4" />} />
            <div className="flex flex-wrap gap-2 px-5 pb-1 sm:px-6">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  aria-pressed={category === c}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                    category === c
                      ? 'border-brand-300 bg-brand-50 text-brand-700'
                      : 'border-line bg-white text-ink-muted hover:border-brand-200',
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
            <CardBody className="pt-4">
              {filtered.length === 0 ? (
                <EmptyState
                  icon={<Search className="h-6 w-6" />}
                  title="No guides match"
                  description={`Nothing found for “${query}”. Try the copilot — it can answer product questions in plain language.`}
                  action={<ButtonLink to="/app/copilot">Ask the copilot</ButtonLink>}
                />
              ) : (
                <ul className="space-y-2">
                  {filtered.map((a, i) => {
                    const isOpen = open === a.id
                    return (
                      <motion.li
                        key={a.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.035, duration: 0.35 }}
                        className={cn(
                          'overflow-hidden rounded-2xl border transition-colors duration-200',
                          isOpen ? 'border-brand-200 bg-brand-50/30' : 'border-line bg-white',
                        )}
                      >
                        <button
                          onClick={() => setOpen(isOpen ? null : a.id)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center gap-3 p-4 text-left"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block text-[14px] font-semibold tracking-[-0.01em] text-ink">
                              {a.title}
                            </span>
                            <span className="mt-1 flex items-center gap-2.5">
                              <Badge tone="neutral">{a.category}</Badge>
                              <span className="inline-flex items-center gap-1 text-[11.5px] text-ink-soft">
                                <Clock className="h-3 w-3" aria-hidden />
                                {a.minutes} min read
                              </span>
                            </span>
                          </span>
                        </button>
                        <motion.div
                          initial={false}
                          animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
                          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="px-4 pb-4 text-[13.5px] leading-relaxed text-ink-muted text-pretty">
                            {a.body}
                          </p>
                        </motion.div>
                      </motion.li>
                    )
                  })}
                </ul>
              )}
            </CardBody>
          </Card>

          {/* FAQ */}
          <Card>
            <CardHeader title="Frequently asked" subtitle="The questions that come up most often" />
            <CardBody className="pt-0">
              <Accordion items={faqs.map((f) => ({ question: f.question, answer: f.answer }))} />
            </CardBody>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="bg-gradient-to-br from-brand-600 to-teal-600 p-5 text-white">
              <Bot className="h-5 w-5" aria-hidden />
              <p className="mt-3 text-[15px] font-semibold">Ask the copilot instead</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/80 text-pretty">
                It answers product questions as well as business ones, in Tamil, Hindi or English.
              </p>
              <ButtonLink
                to="/app/copilot"
                size="sm"
                className="mt-4 border-transparent bg-white text-brand-700 hover:bg-white/90"
              >
                Open copilot
              </ButtonLink>
            </div>
          </Card>

          <Card>
            <CardHeader title="Talk to a human" icon={<LifeBuoy className="h-4 w-4" />} />
            <CardBody className="space-y-2.5 pt-0">
              {[
                { icon: MessageCircle, label: 'WhatsApp support', value: 'Replies within 2 hours, 8 AM – 9 PM' },
                { icon: Phone, label: links.contactPhone, value: 'Monday to Saturday, 9 AM – 7 PM' },
                { icon: Mail, label: links.contactEmail, value: 'Replies within one working day' },
              ].map((c) => (
                <button
                  key={c.label}
                  onClick={() => push({ tone: 'info', title: 'Support', body: `In the deployed build this opens ${c.label}.` })}
                  className="flex w-full items-start gap-3 rounded-xl border border-line bg-white p-3.5 text-left transition-colors hover:border-brand-200 hover:bg-brand-50/40"
                >
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                    <c.icon className="h-3.5 w-3.5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[12.5px] font-semibold text-ink">{c.label}</span>
                    <span className="block text-[11.5px] leading-snug text-ink-soft">{c.value}</span>
                  </span>
                </button>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Resources" />
            <CardBody className="space-y-2 pt-0">
              {[
                { label: 'Documentation', href: links.docs },
                { label: 'Source on GitHub', href: links.github },
                { label: 'Demo video', href: links.video },
              ].map((r) => (
                <a
                  key={r.label}
                  href={r.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="block rounded-xl border border-line bg-white px-3.5 py-2.5 text-[12.5px] font-medium text-ink-muted transition-colors hover:border-brand-200 hover:bg-brand-50/40 hover:text-ink"
                >
                  {r.label}
                </a>
              ))}
            </CardBody>
          </Card>

          <div className="rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
            <SectionLabel className="text-brand-700">Onboarding help</SectionLabel>
            <p className="mt-2.5 text-[12px] leading-relaxed text-ink-muted text-pretty">
              Importing your first twelve months of history is the single thing that most improves
              forecast accuracy. If your data is in Tally, Vyapar or Marg, support will run the
              import with you on a call — it usually takes fifteen minutes.
            </p>
            <Button
              size="sm"
              variant="outline"
              className="mt-3"
              onClick={() => push({ tone: 'success', title: 'Callback requested', body: 'Support will call within one working day to run the import with you.' })}
            >
              Request a callback
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
