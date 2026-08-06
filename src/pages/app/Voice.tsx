import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, Languages, Mic, Sparkles, Volume2, Waves } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, Dot } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { useApp } from '../../store/useApp'
import { SERIES_HEX } from '../../lib/viz'
import { cn, inr } from '../../lib/utils'
import { today } from '../../data/business'
import { creditSummary } from '../../data/people'
import { inventoryStats } from '../../data/catalog'

type Lang = 'ta' | 'en' | 'hi'

const LANGUAGES: { id: Lang; label: string; native: string; locale: string }[] = [
  { id: 'ta', label: 'Tamil', native: 'தமிழ்', locale: 'ta-IN' },
  { id: 'en', label: 'English', native: 'English', locale: 'en-IN' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी', locale: 'hi-IN' },
]

type Exchange = {
  prompt: Record<Lang, string>
  transliteration?: Record<Lang, string>
  reply: Record<Lang, string>
  chips: string[]
}

const EXCHANGES: Exchange[] = [
  {
    prompt: {
      ta: 'இன்றைய விற்பனை என்ன?',
      en: "What's today's sales?",
      hi: 'आज की बिक्री कितनी है?',
    },
    transliteration: {
      ta: 'Indraiya virpanai enna?',
      en: '',
      hi: 'Aaj ki bikri kitni hai?',
    },
    reply: {
      ta: `இன்று ${inr(today.sales)} விற்பனை. நேற்றை விட 12.4% அதிகம். ${today.billsCount} பில்கள், சராசரி ₹${today.avgTicket}.`,
      en: `Today's sales are ${inr(today.sales)}, up 12.4% on yesterday across ${today.billsCount} bills at an average of ₹${today.avgTicket}.`,
      hi: `आज की बिक्री ${inr(today.sales)} है, कल से 12.4% ज़्यादा। ${today.billsCount} बिल, औसत ₹${today.avgTicket}।`,
    },
    chips: ['Sales', 'Today'],
  },
  {
    prompt: {
      ta: 'யார் பணம் தரவில்லை?',
      en: 'Who has not paid me?',
      hi: 'किसने पैसे नहीं दिए?',
    },
    transliteration: {
      ta: 'Yaar panam tharavillai?',
      en: '',
      hi: 'Kisne paise nahi diye?',
    },
    reply: {
      ta: `மொத்தம் ${inr(creditSummary.totalOutstanding)} வர வேண்டும். மீனாட்சி கேட்டரிங் ₹62,400 — 52 நாட்கள் ஆகிவிட்டது. அதுதான் முதலில் வசூலிக்க வேண்டியது.`,
      en: `${inr(creditSummary.totalOutstanding)} is outstanding in total. Meenakshi Catering owes ₹62,400 and is 52 days overdue — that is the one to chase first.`,
      hi: `कुल ${inr(creditSummary.totalOutstanding)} बकाया है। मीनाक्षी कैटरिंग के ₹62,400 — 52 दिन हो गए। पहले वही वसूलना चाहिए।`,
    },
    chips: ['Credit', 'Collections'],
  },
  {
    prompt: {
      ta: 'எந்த சரக்கு தீர்ந்து போகிறது?',
      en: 'What stock is running out?',
      hi: 'कौन सा स्टॉक ख़त्म हो रहा है?',
    },
    transliteration: {
      ta: 'Endha sarakku theerndhu pogiradhu?',
      en: '',
      hi: 'Kaun sa stock khatam ho raha hai?',
    },
    reply: {
      ta: `${inventoryStats.lowStock} பொருட்கள் குறைவாக உள்ளன. சூரியகாந்தி எண்ணெய் 6 நாட்களுக்கு மட்டுமே. இன்றே ஆர்டர் போடுங்கள்.`,
      en: `${inventoryStats.lowStock} lines are below reorder point. Sunflower oil has just 6 days of cover — order it today.`,
      hi: `${inventoryStats.lowStock} चीज़ें रीऑर्डर पॉइंट से नीचे हैं। सूरजमुखी तेल सिर्फ़ 6 दिन का बचा है — आज ही ऑर्डर करें।`,
    },
    chips: ['Inventory', 'Restock'],
  },
  {
    prompt: {
      ta: 'செப்டம்பர் மாதம் பணம் போதுமா?',
      en: 'Will I have enough cash in September?',
      hi: 'क्या सितंबर में पैसे पूरे पड़ेंगे?',
    },
    transliteration: {
      ta: 'September maadham panam podhuma?',
      en: '',
      hi: 'Kya September mein paise poore padenge?',
    },
    reply: {
      ta: 'இல்லை. செப்டம்பர் மூன்றாவது வாரத்தில் ₹1.15 லட்சம் குறைவு. சப்ளையர் பணத்தை இரண்டாக பிரித்தால் சரியாகிவிடும்.',
      en: 'No — you fall ₹1.15L short in the third week of September. Splitting the supplier settlement into two tranches closes the gap.',
      hi: 'नहीं — सितंबर के तीसरे हफ़्ते में ₹1.15 लाख की कमी है। सप्लायर का भुगतान दो हिस्सों में करें तो पूरा हो जाएगा।',
    },
    chips: ['Cash flow', 'Risk'],
  },
]

export default function Voice() {
  const { push } = useToast()
  const { session } = useApp()
  const [lang, setLang] = useState<Lang>(session.language === 'தமிழ்' ? 'ta' : session.language === 'हिन्दी' ? 'hi' : 'en')
  const [state, setState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle')
  const [exchangeIndex, setExchangeIndex] = useState(0)
  const [transcript, setTranscript] = useState('')
  const [history, setHistory] = useState<{ q: string; a: string }[]>([])
  const timers = useRef<number[]>([])

  const exchange = EXCHANGES[exchangeIndex]!
  const fullPrompt = exchange.prompt[lang]

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  const start = () => {
    if (state !== 'idle') {
      clearTimers()
      setState('idle')
      setTranscript('')
      return
    }
    clearTimers()
    setTranscript('')
    setState('listening')

    // Type the transcript out to simulate live speech recognition.
    const words = fullPrompt.split(' ')
    words.forEach((_, i) => {
      timers.current.push(
        window.setTimeout(() => setTranscript(words.slice(0, i + 1).join(' ')), 280 * (i + 1)),
      )
    })

    const listenMs = 280 * words.length + 500
    timers.current.push(window.setTimeout(() => setState('thinking'), listenMs))
    timers.current.push(
      window.setTimeout(() => {
        setState('speaking')
        setHistory((h) => [{ q: fullPrompt, a: exchange.reply[lang] }, ...h].slice(0, 6))
      }, listenMs + 1100),
    )
    timers.current.push(
      window.setTimeout(() => {
        setState('idle')
        setExchangeIndex((i) => (i + 1) % EXCHANGES.length)
      }, listenMs + 5200),
    )
  }

  const bars = useMemo(() => Array.from({ length: 28 }, (_, i) => i), [])

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <Badge tone="brand" icon={<Languages className="h-3 w-3" />}>
            Tamil · English · Hindi, with mid-sentence code-switching
          </Badge>
        }
        title="Voice Business Assistant"
        subtitle="Built for owners who are at the counter with their hands full. Ask a question out loud and get the answer spoken back in the language you asked it in."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card className="overflow-hidden">
          <div className="relative flex min-h-[520px] flex-col items-center justify-center bg-gradient-to-b from-white to-canvas px-6 py-12">
            <div className="absolute left-1/2 top-6 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-line bg-white p-1">
              {LANGUAGES.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setLang(l.id)}
                  aria-pressed={lang === l.id}
                  className={cn(
                    'rounded-xl px-3.5 py-1.5 text-[13px] font-semibold transition-colors duration-200',
                    lang === l.id ? 'bg-ink text-white' : 'text-ink-muted hover:bg-black/[0.04]',
                  )}
                >
                  {l.native}
                </button>
              ))}
            </div>

            <div className="relative mt-8 grid place-items-center">
              <AnimatePresence>
                {state === 'listening' ? (
                  <>
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="absolute h-32 w-32 rounded-full border-2 border-brand-400"
                        initial={{ scale: 0.9, opacity: 0.6 }}
                        animate={{ scale: 2.1, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.65, ease: 'easeOut' }}
                      />
                    ))}
                  </>
                ) : null}
              </AnimatePresence>

              <motion.button
                onClick={start}
                aria-label={state === 'idle' ? 'Start listening' : 'Stop'}
                animate={{ scale: state === 'listening' ? [1, 1.05, 1] : 1 }}
                transition={{ duration: 1.4, repeat: state === 'listening' ? Infinity : 0 }}
                className={cn(
                  'relative grid h-32 w-32 place-items-center rounded-full text-white shadow-glow transition-colors duration-300',
                  state === 'idle'
                    ? 'bg-gradient-to-br from-brand-600 to-brand-800'
                    : state === 'listening'
                      ? 'bg-gradient-to-br from-status-critical to-[#9B2A2A]'
                      : state === 'thinking'
                        ? 'bg-gradient-to-br from-brand-500 to-teal-600'
                        : 'bg-gradient-to-br from-teal-500 to-teal-700',
                )}
              >
                {state === 'speaking' ? (
                  <Volume2 className="h-12 w-12" aria-hidden />
                ) : state === 'thinking' ? (
                  <Sparkles className="h-12 w-12" aria-hidden />
                ) : (
                  <Mic className="h-12 w-12" aria-hidden />
                )}
              </motion.button>
            </div>

            <div className="mt-10 flex h-14 items-center justify-center gap-1" aria-hidden>
              {bars.map((i) => {
                const activeState = state === 'listening' || state === 'speaking'
                return (
                  <motion.span
                    key={i}
                    className="w-1 rounded-full"
                    style={{
                      background:
                        state === 'speaking' ? SERIES_HEX[1] : state === 'listening' ? '#D03B3B' : '#D9D9E8',
                    }}
                    animate={{
                      height: activeState
                        ? [8, 10 + ((i * 13) % 34), 8]
                        : 6,
                    }}
                    transition={{
                      duration: 0.8 + ((i % 5) * 0.12),
                      repeat: activeState ? Infinity : 0,
                      ease: 'easeInOut',
                      delay: (i % 7) * 0.06,
                    }}
                  />
                )
              })}
            </div>

            <p className="mt-6 text-[12.5px] font-semibold uppercase tracking-[0.09em] text-ink-soft">
              {state === 'idle'
                ? 'Tap to speak'
                : state === 'listening'
                  ? 'Listening…'
                  : state === 'thinking'
                    ? 'Thinking…'
                    : 'Speaking'}
            </p>

            <div className="mt-5 min-h-[120px] w-full max-w-lg text-center">
              <AnimatePresence mode="wait">
                {transcript && state !== 'speaking' ? (
                  <motion.div
                    key="transcript"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <p className="text-[19px] font-semibold leading-snug tracking-[-0.015em] text-ink text-balance">
                      {transcript}
                      {state === 'listening' ? (
                        <motion.span
                          className="ml-0.5 inline-block h-5 w-0.5 bg-brand-600 align-middle"
                          animate={{ opacity: [1, 0, 1] }}
                          transition={{ duration: 0.9, repeat: Infinity }}
                        />
                      ) : null}
                    </p>
                    {exchange.transliteration?.[lang] ? (
                      <p className="mt-1.5 text-[12.5px] text-ink-soft">{exchange.transliteration[lang]}</p>
                    ) : null}
                  </motion.div>
                ) : state === 'speaking' ? (
                  <motion.div
                    key="reply"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5 text-left"
                  >
                    <div className="flex items-center gap-2">
                      <Bot className="h-3.5 w-3.5 text-teal-700" aria-hidden />
                      <span className="text-[10.5px] font-bold uppercase tracking-[0.07em] text-teal-700">
                        FinPulse
                      </span>
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink text-pretty">
                      {exchange.reply[lang]}
                    </p>
                  </motion.div>
                ) : (
                  <motion.p
                    key="hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-[14px] leading-relaxed text-ink-soft text-pretty"
                  >
                    Try “{fullPrompt}”
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <Button
              variant={state === 'idle' ? 'primary' : 'outline'}
              size="lg"
              className="mt-4"
              onClick={start}
              icon={<Mic className="h-4 w-4" />}
            >
              {state === 'idle' ? 'Start speaking' : 'Stop'}
            </Button>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="What you can ask" subtitle={`In ${LANGUAGES.find((l) => l.id === lang)!.native}`} />
            <CardBody className="pt-0">
              <ul className="space-y-2">
                {EXCHANGES.map((e, i) => (
                  <li key={i}>
                    <button
                      onClick={() => {
                        setExchangeIndex(i)
                        setTranscript('')
                        setState('idle')
                      }}
                      className={cn(
                        'w-full rounded-xl border px-3.5 py-2.5 text-left transition-colors',
                        i === exchangeIndex
                          ? 'border-brand-300 bg-brand-50/60'
                          : 'border-line bg-white hover:border-brand-200',
                      )}
                    >
                      <span className="block text-[12.5px] font-medium text-ink">{e.prompt[lang]}</span>
                      <span className="mt-1 flex flex-wrap gap-1.5">
                        {e.chips.map((c) => (
                          <span key={c} className="rounded-full bg-black/[0.045] px-1.5 py-0.5 text-[10px] font-semibold text-ink-soft">
                            {c}
                          </span>
                        ))}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>

          {history.length > 0 ? (
            <Card>
              <CardHeader title="This session" subtitle={`${history.length} exchanges`} icon={<Waves className="h-4 w-4" />} />
              <CardBody className="pt-0">
                <ul className="space-y-3">
                  {history.map((h, i) => (
                    <li key={i} className="border-b border-line-soft pb-3 last:border-0 last:pb-0">
                      <p className="text-[12.5px] font-semibold text-ink">{h.q}</p>
                      <p className="mt-1 text-[12px] leading-relaxed text-ink-muted text-pretty">{h.a}</p>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          ) : null}

          <Card>
            <CardHeader title="How it works" />
            <CardBody className="pt-0">
              <ul className="space-y-2.5">
                {[
                  ['On-device wake word', 'No audio leaves the phone until you speak a query'],
                  ['Code-switching', 'Handles Tamil and English mixed mid-sentence'],
                  ['Grounded answers', 'Same data and model as the text copilot'],
                  ['Spoken response', 'Replies in the language you asked in'],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-start gap-2.5">
                    <Dot color={SERIES_HEX[1]} className="mt-1.5" />
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-medium text-ink">{k}</span>
                      <span className="block text-[11.5px] leading-relaxed text-ink-soft text-pretty">{v}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>

          <div className="rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
            <SectionLabel className="text-brand-700">Built for the counter</SectionLabel>
            <p className="mt-2.5 text-[12px] leading-relaxed text-ink-muted text-pretty">
              Speech recognition runs on the device and only the transcribed question is sent for an
              answer. That keeps it usable on a mid-range Android phone over a patchy connection, and
              means no audio ever leaves the shop.
            </p>
            <Button
              size="sm"
              variant="outline"
              className="mt-3"
              onClick={() =>
                push({
                  tone: 'info',
                  title: 'Microphone access',
                  body: 'Grant access once and the assistant is available from any screen via the mic in the top bar.',
                })
              }
            >
              Manage permissions
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
