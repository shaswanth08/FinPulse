import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Mail, MailCheck } from 'lucide-react'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/FormControls'
import { business } from '../../data/business'

export default function ForgotPassword() {
  const [email, setEmail] = useState(business.ownerEmail)
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.includes('@')) {
      setError('Enter a valid email address')
      return
    }
    setError('')
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setSent(true)
    }, 700)
  }

  return (
    <AuthLayout
      title={sent ? 'Check your inbox' : 'Reset your password'}
      subtitle={
        sent
          ? `If an account exists for ${email}, a reset link is on its way. The link expires in 30 minutes.`
          : 'Enter the email on your account and we will send a secure reset link.'
      }
      backTo="/login"
      backLabel="Back to sign in"
    >
      {sent ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="flex items-start gap-3.5 rounded-2xl border border-grow-200 bg-grow-50 p-5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-grow-600">
              <MailCheck className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-[14px] font-semibold text-ink">Reset link sent</p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-muted text-pretty">
                Open the link on this device to set a new password. Nothing arrived? Check spam, or
                resend below.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={() => setSent(false)} icon={<ArrowLeft className="h-4 w-4" />}>
              Use a different email
            </Button>
            <Button variant="ghost" onClick={submit} loading={loading}>
              Resend link
            </Button>
          </div>

          <p className="text-[13px] text-ink-muted">
            Remembered it?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Back to sign in
            </Link>
          </p>
        </motion.div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Input
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<Mail className="h-4 w-4" />}
            placeholder="you@business.in"
            autoComplete="email"
            error={error}
            required
          />
          <Button
            type="submit"
            size="lg"
            loading={loading}
            className="w-full"
            iconRight={loading ? undefined : <ArrowRight className="h-4 w-4" />}
          >
            Send reset link
          </Button>
          <p className="text-center text-[13px] text-ink-muted">
            Remembered it?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Back to sign in
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
