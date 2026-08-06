import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Building2, Lock, Mail, Phone, User } from 'lucide-react'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Checkbox, Input } from '../../components/ui/FormControls'
import { useApp } from '../../store/useApp'

export default function Register() {
  const { updateSession } = useApp()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    business: '',
    email: '',
    phone: '',
    password: '',
  })
  const [agree, setAgree] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const strength = passwordStrength(form.password)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = 'Enter your name'
    if (!form.business.trim()) next.business = 'Enter your business name'
    if (!form.email.includes('@')) next.email = 'Enter a valid email'
    if (form.phone.replace(/\D/g, '').length < 10) next.phone = 'Enter a 10-digit mobile number'
    if (form.password.length < 8) next.password = 'Use at least 8 characters'
    setErrors(next)
    if (Object.keys(next).length) return
    if (!agree) return

    setLoading(true)
    setTimeout(() => {
      updateSession({ name: form.name, email: form.email, businessName: form.business })
      navigate('/verify', { state: { email: form.email, phone: form.phone } })
    }, 700)
  }

  return (
    <AuthLayout
      title="Create your business account"
      subtitle="Two minutes to set up. Twelve months of history is enough to train your first forecast."
      footer={
        <p className="text-center text-[13.5px] text-ink-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Your name"
            value={form.name}
            onChange={set('name')}
            icon={<User className="h-4 w-4" />}
            placeholder="Ravi Kumar"
            autoComplete="name"
            error={errors.name}
            required
          />
          <Input
            label="Business name"
            value={form.business}
            onChange={set('business')}
            icon={<Building2 className="h-4 w-4" />}
            placeholder="Ravi Grocery Store"
            error={errors.business}
            required
          />
        </div>

        <Input
          label="Email address"
          type="email"
          value={form.email}
          onChange={set('email')}
          icon={<Mail className="h-4 w-4" />}
          placeholder="you@business.in"
          autoComplete="email"
          error={errors.email}
          required
        />

        <Input
          label="Mobile number"
          type="tel"
          value={form.phone}
          onChange={set('phone')}
          icon={<Phone className="h-4 w-4" />}
          placeholder="98430 21764"
          hint="For OTP and alerts"
          autoComplete="tel"
          error={errors.phone}
          required
        />

        <div>
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={set('password')}
            icon={<Lock className="h-4 w-4" />}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            error={errors.password}
            required
          />
          {form.password ? (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex flex-1 gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className="h-1 flex-1 rounded-full transition-colors duration-300"
                    style={{ background: i < strength.score ? strength.color : '#E7E7F2' }}
                  />
                ))}
              </div>
              <span className="w-16 text-right text-[11.5px] font-semibold" style={{ color: strength.color }}>
                {strength.label}
              </span>
            </div>
          ) : null}
        </div>

        <div className="pt-1">
          <Checkbox
            checked={agree}
            onChange={setAgree}
            label={
              <>
                I agree to the{' '}
                <span className="font-semibold text-brand-600">Terms of Service</span> and{' '}
                <span className="font-semibold text-brand-600">Privacy Policy</span>
              </>
            }
          />
        </div>

        <Button
          type="submit"
          size="lg"
          loading={loading}
          disabled={!agree}
          className="w-full"
          iconRight={loading ? undefined : <ArrowRight className="h-4 w-4" />}
        >
          Create account
        </Button>
      </form>
    </AuthLayout>
  )
}

function passwordStrength(pw: string) {
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  const map = [
    { label: 'Weak', color: '#D03B3B' },
    { label: 'Weak', color: '#D03B3B' },
    { label: 'Fair', color: '#FAB219' },
    { label: 'Good', color: '#6C3EF4' },
    { label: 'Strong', color: '#0CA30C' },
  ]
  return { score, ...map[score]! }
}
