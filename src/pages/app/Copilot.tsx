import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUp,
  Bot,
  Copy,
  Database,
  Mic,
  RotateCcw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  User,
} from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, Dot } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { BarSeriesChart, TrendChart } from '../../components/charts/Charts'
import { copilotAnswers, copilotFallback, copilotSuggestions, type CopilotAnswer, type CopilotChart } from '../../data/system'
import { business } from '../../data/business'
import { SERIES_HEX } from '../../lib/viz'
import { inr, inrCompact } from '../../lib/utils'

type Message =
  | { id: string; role: 'user'; text: string }
  | { id: string; role: 'assistant'; answer: CopilotAnswer | null; text?: string; thinking?: boolean }

let counter = 0
const nextId = () => `m-${++counter}`

function match(question: string): CopilotAnswer | null {
  const q = question.toLowerCase()
  let best: { answer: CopilotAnswer; score: number } | null = null
  for (const a of copilotAnswers) {
    const words = a.question.toLowerCase().split(/\W+/).filter((w) => w.length > 3)
    const score = words.reduce((acc, w) => acc + (q.includes(w) ? 1 : 0), 0)
    if (!best || score > best.score) best = { answer: a, score }
  }
  return best && best.score >= 2 ? best.answer : null
}

export default function Copilot() {
  const { push } = useToast()
  const [params, setParams] = useSearchParams()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const ask = useMemo(
    () => (question: string) => {
      if (!question.trim() || busy) return
      const userMsg: Message = { id: nextId(), role: 'user', text: question.trim() }
      const thinkingId = nextId()
      setMessages((m) => [...m, userMsg, { id: thinkingId, role: 'assistant', answer: null, thinking: true }])
      setInput('')
      setBusy(true)

      setTimeout(() => {
        const answer = match(question)
        setMessages((m) =>
          m.map((msg) =>
            msg.id === thinkingId
              ? { id: thinkingId, role: 'assistant', answer, text: answer ? undefined : copilotFallback.answer }
              : msg,
          ),
        )
        setBusy(false)
      }, 1250)
    },
    [busy],
  )

  /* A question can arrive from the command palette or the dashboard chips. */
  useEffect(() => {
    const q = params.get('q')
    if (q) {
      ask(q)
      setParams({}, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const empty = messages.length === 0

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <Badge tone="brand" icon={<Sparkles className="h-3 w-3" />}>
            Grounded in your ledger, forecast and external feeds
          </Badge>
        }
        title="AI Business Copilot"
        subtitle="Ask anything about the business in plain language. Every answer returns the numbers, a chart where one helps, the sources it drew on and a confidence figure."
        actions={
          <>
            <ButtonLink to="/app/voice" variant="outline" icon={<Mic className="h-4 w-4" />}>
              Speak instead
            </ButtonLink>
            {messages.length > 0 ? (
              <Button variant="ghost" icon={<RotateCcw className="h-4 w-4" />} onClick={() => setMessages([])}>
                Clear
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <Card className="flex h-[calc(100dvh-260px)] min-h-[520px] flex-col overflow-hidden">
          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
            {empty ? (
              <EmptyConversation onAsk={ask} />
            ) : (
              <ul className="space-y-6">
                <AnimatePresence initial={false}>
                  {messages.map((m) => (
                    <motion.li
                      key={m.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {m.role === 'user' ? (
                        <UserBubble text={m.text} />
                      ) : m.thinking ? (
                        <Thinking />
                      ) : (
                        <AssistantBubble
                          answer={m.answer}
                          fallback={m.text}
                          onFollowUp={ask}
                          onFeedback={(good) =>
                            push({
                              tone: good ? 'success' : 'info',
                              title: good ? 'Thanks — noted' : 'Feedback recorded',
                              body: good
                                ? 'The model reinforces the reasoning path that produced this answer.'
                                : 'Tell us what was wrong and the model down-weights that path for your business.',
                            })
                          }
                        />
                      )}
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>

          <div className="border-t border-line bg-white/80 p-3 sm:p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                ask(input)
              }}
              className="flex items-end gap-2 rounded-2xl border border-line bg-white p-2 transition-colors focus-within:border-brand-300 focus-within:ring-4 focus-within:ring-brand-500/10"
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    ask(input)
                  }
                }}
                rows={1}
                aria-label="Ask the copilot"
                placeholder={`Ask about ${business.name}…`}
                className="max-h-32 min-h-[38px] flex-1 resize-none bg-transparent px-2.5 py-2 text-[14px] text-ink outline-none placeholder:text-ink-faint"
              />
              <Button
                type="submit"
                disabled={!input.trim() || busy}
                aria-label="Send question"
                className="h-9 w-9 shrink-0 rounded-xl p-0"
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
            </form>
            <p className="mt-2 px-1 text-[11px] text-ink-soft">
              Answers are drawn from your own ledger and forecast. Always confirm figures before
              acting on a material decision.
            </p>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Try asking" subtitle="Six questions with full reasoning" />
            <CardBody className="pt-0">
              <ul className="space-y-2">
                {copilotSuggestions.map((q) => (
                  <li key={q}>
                    <button
                      onClick={() => ask(q)}
                      disabled={busy}
                      className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-left text-[12.5px] font-medium text-ink-muted transition-colors hover:border-brand-200 hover:bg-brand-50/50 hover:text-ink disabled:opacity-50"
                    >
                      {q}
                    </button>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="What it can see" icon={<Database className="h-4 w-4" />} />
            <CardBody className="pt-0">
              <ul className="space-y-2.5">
                {[
                  ['Transaction ledger', '18,204 invoices · 26 months'],
                  ['Cash flow forecast', 'v3.2 · 87% confidence'],
                  ['Risk register', '6 live exposures'],
                  ['Inventory & suppliers', '28 SKUs · 5 vendors'],
                  ['Credit book', '11 accounts · ₹2.11L'],
                  ['External feeds', 'IMD · Agmarknet · festivals'],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-start gap-2.5">
                    <Dot color={SERIES_HEX[0]} className="mt-1.5" />
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-medium text-ink">{k}</span>
                      <span className="block text-[11px] text-ink-soft num">{v}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>

          <div className="rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
            <SectionLabel className="text-brand-700">Grounded in your data</SectionLabel>
            <p className="mt-2.5 text-[12px] leading-relaxed text-ink-muted text-pretty">
              The copilot answers from your data, never from general knowledge about retail. If a
              figure is not in your ledger it says so rather than estimating — and every answer lists
              the sources it drew on.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function EmptyConversation({ onAsk }: { onAsk: (q: string) => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center py-10 text-center">
      <motion.span
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-brand-600 to-teal-600 text-white shadow-glow"
      >
        <Bot className="h-7 w-7" aria-hidden />
      </motion.span>
      <h2 className="mt-5 text-[22px] font-bold tracking-[-0.028em] text-ink">
        What would you like to know?
      </h2>
      <p className="mt-2 max-w-md text-[14px] leading-relaxed text-ink-muted text-pretty">
        I have your full transaction history, the six-month forecast, the risk register and today's
        market and weather feeds. Ask in English, Tamil or Hindi.
      </p>
      <div className="mt-7 grid w-full max-w-lg gap-2.5 sm:grid-cols-2">
        {copilotSuggestions.slice(0, 4).map((q) => (
          <button
            key={q}
            onClick={() => onAsk(q)}
            className="rounded-2xl border border-line bg-white px-4 py-3 text-left text-[13px] font-medium text-ink-muted transition-colors hover:border-brand-200 hover:bg-brand-50/50 hover:text-ink"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  )
}

function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end gap-3">
      <div className="max-w-[80%] rounded-2xl rounded-tr-md bg-brand-600 px-4 py-2.5 text-[14px] leading-relaxed text-white">
        {text}
      </div>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-white">
        <User className="h-4 w-4" aria-hidden />
      </span>
    </div>
  )
}

function Thinking() {
  return (
    <div className="flex gap-3">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-teal-600 text-white">
        <Bot className="h-4 w-4" aria-hidden />
      </span>
      <div className="pt-1.5">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-brand-400"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }}
            />
          ))}
          <span className="ml-2 text-[12.5px] text-ink-soft">Reading your ledger and forecast…</span>
        </div>
      </div>
    </div>
  )
}

function AssistantBubble({
  answer,
  fallback,
  onFollowUp,
  onFeedback,
}: {
  answer: CopilotAnswer | null
  fallback?: string
  onFollowUp: (q: string) => void
  onFeedback: (good: boolean) => void
}) {
  return (
    <div className="flex gap-3">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-teal-600 text-white">
        <Bot className="h-4 w-4" aria-hidden />
      </span>

      <div className="min-w-0 flex-1">
        {answer ? (
          <>
            <p className="text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink text-pretty">
              {answer.short}
            </p>
            <p className="mt-2.5 text-[14px] leading-relaxed text-ink-muted text-pretty">{answer.answer}</p>

            {answer.bullets ? (
              <ul className="mt-3.5 space-y-2">
                {answer.bullets.map((b) => (
                  <li key={b} className="flex gap-2.5">
                    <Dot color={SERIES_HEX[0]} className="mt-1.5" />
                    <span className="text-[13.5px] leading-relaxed text-ink-muted text-pretty">{b}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {answer.chart ? <AnswerChart chart={answer.chart} /> : null}

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line-soft pt-3">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-brand-700">
                <Sparkles className="h-3 w-3" aria-hidden />
                {answer.confidence}% confidence
              </span>
              <span className="text-[11.5px] text-ink-soft">
                Sources: {answer.sources.join(' · ')}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                onClick={() => onFeedback(true)}
                aria-label="Helpful"
                className="grid h-7 w-7 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-grow-50 hover:text-grow-600"
              >
                <ThumbsUp className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onFeedback(false)}
                aria-label="Not helpful"
                className="grid h-7 w-7 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-[#FDECEC] hover:text-status-critical"
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => navigator.clipboard?.writeText(answer.answer)}
                aria-label="Copy answer"
                className="grid h-7 w-7 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-black/5 hover:text-ink"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>

            {answer.followUps.length ? (
              <div className="mt-3.5">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.07em] text-ink-faint">
                  Follow up
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {answer.followUps.map((f) => (
                    <button
                      key={f}
                      onClick={() => onFollowUp(f)}
                      className="rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-medium text-ink-muted transition-colors hover:border-brand-200 hover:bg-brand-50/60 hover:text-ink"
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <p className="text-[14px] leading-relaxed text-ink-muted text-pretty">{fallback}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {copilotSuggestions.slice(0, 3).map((q) => (
                <button
                  key={q}
                  onClick={() => onFollowUp(q)}
                  className="rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-medium text-ink-muted transition-colors hover:border-brand-200 hover:bg-brand-50/60 hover:text-ink"
                >
                  {q}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function AnswerChart({ chart }: { chart: CopilotChart }) {
  if (chart.kind === 'stats') {
    return (
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {chart.items.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-canvas/60 p-3.5">
            <p className="text-[11px] text-ink-soft">{s.label}</p>
            <p className="mt-1 text-[17px] font-bold tracking-[-0.02em] text-ink num">{s.value}</p>
            {s.sub ? <p className="mt-0.5 text-[10.5px] text-ink-soft">{s.sub}</p> : null}
          </div>
        ))}
      </div>
    )
  }

  const series = chart.series.map((s) => ({
    key: s.key,
    label: s.label,
    color: SERIES_HEX[s.slot]!,
    format: chart.kind === 'bar' && s.key !== 'outstanding' && s.key !== 'contribution' ? (n: number) => `${n} units` : inr,
  }))

  return (
    <div className="mt-4 rounded-2xl border border-line bg-white p-4">
      <p className="text-[12.5px] font-semibold text-ink">{chart.title}</p>
      {series.length > 1 ? (
        <div className="mt-1.5 flex flex-wrap items-center gap-3">
          {series.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5 text-[11.5px] text-ink-muted">
              <Dot color={s.color} />
              {s.label}
            </span>
          ))}
        </div>
      ) : null}
      <div className="-mx-2 mt-2">
        {chart.kind === 'trend' ? (
          <TrendChart data={chart.data} labelKey={chart.labelKey} height={190} series={series} yFormat={inrCompact} />
        ) : (
          <BarSeriesChart
            data={chart.data}
            labelKey={chart.labelKey}
            height={210}
            series={series}
            yFormat={series[0]?.format === inr ? inrCompact : (n) => String(n)}
          />
        )}
      </div>
    </div>
  )
}
