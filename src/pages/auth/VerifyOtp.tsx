import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, MailCheck, ShieldCheck } from 'lucide-react'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Button } from '../../components/ui/Button'
import { cn } from '../../lib/utils'

const DEMO_CODE = '482913'

export default function VerifyOtp() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state ?? {}) as { email?: string; phone?: string }

  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const [seconds, setSeconds] = useState(42)
  const [status, setStatus] = useState<'idle' | 'verifying' | 'done' | 'error'>('idle')
  const inputs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (seconds <= 0) return
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  const code = digits.join('')

  useEffect(() => {
    if (code.length !== 6 || status === 'verifying' || status === 'done') return
    setStatus('verifying')
    const t = setTimeout(() => {
      if (code === DEMO_CODE) {
        setStatus('done')
        setTimeout(() => navigate('/onboarding'), 900)
      } else {
        setStatus('error')
      }
    }, 800)
    return () => clearTimeout(t)
  }, [code, status, navigate])

  const setDigit = (i: number, value: string) => {
    const char = value.replace(/\D/g, '').slice(-1)
    setDigits((d) => {
      const next = [...d]
      next[i] = char
      return next
    })
    if (char && i < 5) inputs.current[i + 1]?.focus()
    if (status === 'error') setStatus('idle')
  }

  const onKeyDown = (i: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputs.current[i - 1]?.focus()
    if (e.key === 'ArrowLeft' && i > 0) inputs.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < 5) inputs.current[i + 1]?.focus()
  }

  const onPaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!text) return
    e.preventDefault()
    setDigits(Array.from({ length: 6 }, (_, i) => text[i] ?? ''))
    inputs.current[Math.min(text.length, 5)]?.focus()
  }

  return (
    <AuthLayout
      title="Verify your number"
      subtitle={`We sent a 6-digit code to ${state.phone ? `+91 ${state.phone}` : 'your registered mobile'}. It expires in 10 minutes.`}
      backTo="/register"
      backLabel="Back to sign up"
      footer={
        <div className="rounded-2xl border border-brand-100 bg-brand-50/60 px-4 py-3">
          <p className="text-[12px] leading-relaxed text-ink-muted">
            <span className="font-semibold text-brand-700">Demo code: {DEMO_CODE}</span> — use this
            to continue without waiting for an SMS.
          </p>
        </div>
      }
    >
      <div
        className="flex gap-2.5 sm:gap-3"
        onPaste={onPaste}
        role="group"
        aria-label="Six digit verification code"
      >
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              inputs.current[i] = el
            }}
            value={d}
            onChange={(e) => setDigit(i, e.target.value)}
            onKeyDown={onKeyDown(i)}
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label={`Digit ${i + 1}`}
            maxLength={1}
            autoFocus={i === 0}
            disabled={status === 'done'}
            className={cn(
              'h-14 w-full rounded-xl border bg-white text-center text-[22px] font-semibold text-ink transition-all duration-200 focus:outline-none focus:ring-4 num',
              status === 'error'
                ? 'border-status-critical focus:border-status-critical focus:ring-status-critical/10'
                : status === 'done'
                  ? 'border-grow-400 bg-grow-50 focus:ring-grow-500/10'
                  : 'border-line focus:border-brand-300 focus:ring-brand-500/10',
            )}
          />
        ))}
      </div>

      {status === 'error' ? (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-[13px] font-medium text-status-critical"
        >
          That code did not match. Try {DEMO_CODE}.
        </motion.p>
      ) : null}

      {status === 'done' ? (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold"
          style={{ color: 'var(--success-text)' }}
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden />
          Verified — taking you to setup
        </motion.p>
      ) : null}

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-[13px] text-ink-muted">
          {seconds > 0 ? (
            <>
              Resend code in <span className="font-semibold text-ink num">{seconds}s</span>
            </>
          ) : (
            <button
              onClick={() => setSeconds(42)}
              className="font-semibold text-brand-600 hover:text-brand-700"
            >
              Resend code
            </button>
          )}
        </p>
        <Button
          size="md"
          loading={status === 'verifying'}
          disabled={code.length !== 6 || status === 'done'}
          onClick={() => navigate('/onboarding')}
          iconRight={<ArrowRight className="h-4 w-4" />}
        >
          Continue
        </Button>
      </div>

      <div className="mt-8 space-y-3 border-t border-line pt-6">
        {[
          { icon: MailCheck, text: 'A verification link was also sent to your email' },
          { icon: ShieldCheck, text: 'Two-factor authentication can be enabled later in Settings' },
        ].map((r) => (
          <p key={r.text} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-ink-muted">
            <r.icon className="mt-0.5 h-4 w-4 shrink-0 text-ink-soft" aria-hidden />
            {r.text}
          </p>
        ))}
        <p className="pt-1 text-[12.5px] text-ink-soft">
          Wrong number?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Go back and edit it
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
