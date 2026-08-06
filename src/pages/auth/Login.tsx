import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Lock, Mail, Sparkles } from 'lucide-react'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Checkbox, Input } from '../../components/ui/FormControls'
import { useApp } from '../../store/useApp'
import { business } from '../../data/business'

export default function Login() {
  const { signIn } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState(business.ownerEmail)
  const [password, setPassword] = useState('finpulse-demo')
  const [remember, setRemember] = useState(true)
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
      signIn({ email, onboarded: true })
      navigate('/app')
    }, 700)
  }

  const demoSignIn = () => {
    setLoading(true)
    setTimeout(() => {
      signIn({ email: business.ownerEmail, onboarded: true })
      navigate('/app')
    }, 450)
  }

  return (
    <AuthLayout
      title="Welcome back, Ravi"
      subtitle="Your six-month forecast refreshed at 6:00 AM. One critical risk needs a decision."
      footer={
        <p className="text-center text-[13.5px] text-ink-muted">
          New to FinPulse?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={submit} className="space-y-4">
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
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          icon={<Lock className="h-4 w-4" />}
          placeholder="••••••••"
          autoComplete="current-password"
          required
        />

        <div className="flex items-center justify-between gap-4 pt-0.5">
          <Checkbox checked={remember} onChange={setRemember} label="Keep me signed in" />
          <Link
            to="/forgot-password"
            className="text-[13px] font-semibold text-brand-600 hover:text-brand-700"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          size="lg"
          loading={loading}
          className="w-full"
          iconRight={loading ? undefined : <ArrowRight className="h-4 w-4" />}
        >
          Sign in
        </Button>
      </form>

      <div className="my-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-line" />
        <span className="text-[11.5px] font-semibold uppercase tracking-[0.07em] text-ink-faint">
          or
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <Button
        variant="outline"
        size="lg"
        className="w-full"
        onClick={demoSignIn}
        icon={<Sparkles className="h-4 w-4 text-brand-600" />}
      >
        Enter demo instantly
      </Button>

      <div className="mt-5 rounded-2xl border border-brand-100 bg-brand-50/60 px-4 py-3">
        <p className="text-[12px] leading-relaxed text-ink-muted">
          <span className="font-semibold text-brand-700">Demo account</span> — credentials are
          pre-filled. Sign in to explore the full product with a live grocery business loaded.
        </p>
      </div>
    </AuthLayout>
  )
}
