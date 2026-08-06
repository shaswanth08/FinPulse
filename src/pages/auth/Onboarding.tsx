import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Globe,
  Landmark,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react'
import { Logo } from '../../components/layout/Logo'
import { Button } from '../../components/ui/Button'
import { Input, Label, Select, Textarea } from '../../components/ui/FormControls'
import { useApp } from '../../store/useApp'
import { business } from '../../data/business'
import { cn, inr } from '../../lib/utils'

const STEPS = [
  { id: 'basics', title: 'Business basics', icon: Building2, blurb: 'What you trade and who runs it' },
  { id: 'location', title: 'Location & GST', icon: MapPin, blurb: 'Where you operate and your tax details' },
  { id: 'financials', title: 'Opening position', icon: Wallet, blurb: 'The starting point for every forecast' },
  { id: 'loans', title: 'Loan commitments', icon: Landmark, blurb: 'So EMIs are modelled into cash flow' },
  { id: 'preferences', title: 'Language & alerts', icon: Globe, blurb: 'How FinPulse talks to you' },
] as const

const BUSINESS_TYPES = [
  'Retail — Grocery & Provisions',
  'Retail — General Store',
  'Retail — Pharmacy',
  'Retail — Apparel',
  'Wholesale & Distribution',
  'Restaurant / Food Service',
  'Services',
  'Manufacturing (Small Scale)',
]

const CATEGORIES = [
  'Kirana / General Store',
  'Supermarket',
  'Speciality Foods',
  'Fresh Produce',
  'Household & FMCG',
  'Mixed Retail',
]

type LoanRow = { lender: string; amount: string; emi: string; rate: string }

export default function Onboarding() {
  const navigate = useNavigate()
  const { completeOnboarding } = useApp()
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    name: business.name,
    legalName: business.legalName,
    type: business.type,
    category: business.category,
    owner: business.owner,
    phone: business.ownerPhone,
    address: business.address,
    city: business.city,
    state: business.state,
    pincode: business.pincode,
    gstin: business.gstin,
    fssai: business.fssai,
    openingBalance: '342580',
    monthlyRevenue: '896300',
    employees: '4',
    notes: '',
    language: 'English' as 'English' | 'தமிழ்' | 'हिन्दी',
    alerts: ['Cash flow risks', 'Low stock', 'EMI reminders', 'Festival planning'] as string[],
  })

  const [loanRows, setLoanRows] = useState<LoanRow[]>([
    { lender: 'Canara Bank', amount: '600000', emi: '18450', rate: '11.25' },
    { lender: 'Muthoot Finance', amount: '120000', emi: '8440', rate: '8.4' },
  ])

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const toggleAlert = (a: string) =>
    setForm((f) => ({
      ...f,
      alerts: f.alerts.includes(a) ? f.alerts.filter((x) => x !== a) : [...f.alerts, a],
    }))

  const finish = () => {
    setSaving(true)
    setTimeout(() => {
      completeOnboarding({ businessName: form.name, name: form.owner, language: form.language })
      navigate('/welcome')
    }, 900)
  }

  const next = () => (step === STEPS.length - 1 ? finish() : setStep((s) => s + 1))
  const back = () => (step === 0 ? navigate('/register') : setStep((s) => s - 1))

  const progress = ((step + 1) / STEPS.length) * 100

  return (
    <div className="min-h-[100dvh] bg-canvas">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(124,77,255,0.14),transparent)]"
      />

      <div className="relative mx-auto max-w-5xl px-5 py-8 sm:py-12">
        <div className="flex items-center justify-between">
          <Logo size={30} />
          <button
            onClick={finish}
            className="text-[13px] font-medium text-ink-muted transition-colors hover:text-ink"
          >
            Skip setup
          </button>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[240px_1fr]">
          <div>
            <p className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-ink-soft">
              Business setup
            </p>
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-line">
              <motion.div
                className="h-full rounded-full bg-brand-600"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <p className="mt-2 text-[12px] text-ink-soft num">
              Step {step + 1} of {STEPS.length}
            </p>

            <ol className="mt-6 space-y-1">
              {STEPS.map((s, i) => {
                const done = i < step
                const active = i === step
                return (
                  <li key={s.id}>
                    <button
                      onClick={() => i <= step && setStep(i)}
                      disabled={i > step}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                        active ? 'bg-white shadow-card' : 'hover:bg-white/60',
                        i > step && 'cursor-default opacity-55',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[11px] font-bold transition-colors',
                          done
                            ? 'bg-grow-500 text-white'
                            : active
                              ? 'bg-brand-600 text-white'
                              : 'bg-line text-ink-soft',
                        )}
                      >
                        {done ? <Check className="h-3 w-3" strokeWidth={3} /> : i + 1}
                      </span>
                      <span className="min-w-0">
                        <span
                          className={cn(
                            'block text-[13px] font-semibold',
                            active ? 'text-ink' : 'text-ink-muted',
                          )}
                        >
                          {s.title}
                        </span>
                        <span className="mt-0.5 block text-[11.5px] leading-snug text-ink-soft">
                          {s.blurb}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>

          <div className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-card backdrop-blur-xl sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <h1 className="text-[22px] font-bold tracking-[-0.028em] text-ink">
                  {STEPS[step]!.title}
                </h1>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted text-pretty">
                  {STEP_COPY[step]}
                </p>

                <div className="mt-7 space-y-5">
                  {step === 0 ? (
                    <>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input label="Business name" value={form.name} onChange={(e) => set('name', e.target.value)} required />
                        <Input label="Registered legal name" value={form.legalName} onChange={(e) => set('legalName', e.target.value)} />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Select
                          label="Business type"
                          value={form.type}
                          onChange={(e) => set('type', e.target.value)}
                          options={BUSINESS_TYPES.map((t) => ({ value: t, label: t }))}
                        />
                        <Select
                          label="Category"
                          value={form.category}
                          onChange={(e) => set('category', e.target.value)}
                          options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                        />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input label="Owner name" value={form.owner} onChange={(e) => set('owner', e.target.value)} required />
                        <Input label="Contact number" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
                      </div>
                    </>
                  ) : null}

                  {step === 1 ? (
                    <>
                      <Textarea
                        label="Shop address"
                        value={form.address}
                        onChange={(e) => set('address', e.target.value)}
                        rows={2}
                      />
                      <div className="grid gap-4 sm:grid-cols-3">
                        <Input label="City" value={form.city} onChange={(e) => set('city', e.target.value)} />
                        <Input label="State" value={form.state} onChange={(e) => set('state', e.target.value)} />
                        <Input label="PIN code" value={form.pincode} onChange={(e) => set('pincode', e.target.value)} />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                          label="GSTIN"
                          value={form.gstin}
                          onChange={(e) => set('gstin', e.target.value)}
                          hint="15 characters"
                        />
                        <Input
                          label="FSSAI licence"
                          value={form.fssai}
                          onChange={(e) => set('fssai', e.target.value)}
                          hint="Optional"
                        />
                      </div>
                      <InfoNote>
                        Your city drives the weather and festival models. Coimbatore maps to the IMD
                        Tamil Nadu grid and the regional festival calendar.
                      </InfoNote>
                    </>
                  ) : null}

                  {step === 2 ? (
                    <>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                          label="Opening cash balance"
                          value={form.openingBalance}
                          onChange={(e) => set('openingBalance', e.target.value)}
                          inputMode="numeric"
                          suffix="₹"
                          hint={inr(Number(form.openingBalance) || 0)}
                        />
                        <Input
                          label="Average monthly revenue"
                          value={form.monthlyRevenue}
                          onChange={(e) => set('monthlyRevenue', e.target.value)}
                          inputMode="numeric"
                          suffix="₹"
                          hint={inr(Number(form.monthlyRevenue) || 0)}
                        />
                      </div>
                      <Input
                        label="Number of employees"
                        value={form.employees}
                        onChange={(e) => set('employees', e.target.value)}
                        inputMode="numeric"
                        className="sm:max-w-[220px]"
                      />
                      <Textarea
                        label="Anything unusual about your cash cycle?"
                        hint="Optional"
                        value={form.notes}
                        onChange={(e) => set('notes', e.target.value)}
                        placeholder="e.g. hotel customers pay on the 10th, milk supplier is paid daily in cash"
                      />
                      <InfoNote>
                        The opening balance anchors the forecast. Everything after this is derived
                        from your own transactions — no industry averages.
                      </InfoNote>
                    </>
                  ) : null}

                  {step === 3 ? (
                    <>
                      <div className="space-y-3">
                        {loanRows.map((row, i) => (
                          <div
                            key={i}
                            className="rounded-2xl border border-line bg-canvas/60 p-4"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <p className="text-[12.5px] font-semibold text-ink">Loan {i + 1}</p>
                              <button
                                onClick={() => setLoanRows((r) => r.filter((_, x) => x !== i))}
                                aria-label={`Remove loan ${i + 1}`}
                                className="grid h-7 w-7 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-[#FDECEC] hover:text-status-critical"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <div className="mt-3 grid gap-3 sm:grid-cols-4">
                              <Input
                                label="Lender"
                                value={row.lender}
                                onChange={(e) =>
                                  setLoanRows((r) => r.map((x, xi) => (xi === i ? { ...x, lender: e.target.value } : x)))
                                }
                                className="sm:col-span-2"
                              />
                              <Input
                                label="Outstanding"
                                value={row.amount}
                                inputMode="numeric"
                                onChange={(e) =>
                                  setLoanRows((r) => r.map((x, xi) => (xi === i ? { ...x, amount: e.target.value } : x)))
                                }
                              />
                              <Input
                                label="Monthly EMI"
                                value={row.emi}
                                inputMode="numeric"
                                onChange={(e) =>
                                  setLoanRows((r) => r.map((x, xi) => (xi === i ? { ...x, emi: e.target.value } : x)))
                                }
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <Button
                        variant="outline"
                        onClick={() => setLoanRows((r) => [...r, { lender: '', amount: '', emi: '', rate: '' }])}
                        icon={<Plus className="h-4 w-4" />}
                      >
                        Add another loan
                      </Button>

                      <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-[13px] text-ink-muted">Total monthly EMI obligation</span>
                          <span className="text-[17px] font-bold text-ink num">
                            {inr(loanRows.reduce((a, r) => a + (Number(r.emi) || 0), 0))}
                          </span>
                        </div>
                        <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">
                          This is subtracted from projected cash in every future month, and the risk
                          engine watches your coverage ratio against it.
                        </p>
                      </div>
                    </>
                  ) : null}

                  {step === 4 ? (
                    <>
                      <div>
                        <Label>Preferred language</Label>
                        <div className="grid gap-2.5 sm:grid-cols-3">
                          {(['English', 'தமிழ்', 'हिन्दी'] as const).map((l) => (
                            <button
                              key={l}
                              onClick={() => set('language', l)}
                              className={cn(
                                'rounded-xl border px-4 py-3 text-left transition-colors',
                                form.language === l
                                  ? 'border-brand-300 bg-brand-50 ring-4 ring-brand-500/10'
                                  : 'border-line bg-white hover:border-brand-200',
                              )}
                            >
                              <span className="block text-[14px] font-semibold text-ink">{l}</span>
                              <span className="mt-0.5 block text-[11.5px] text-ink-soft">
                                {l === 'English' ? 'Default' : 'Voice + interface'}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label>Alerts you want</Label>
                        <div className="flex flex-wrap gap-2">
                          {[
                            'Cash flow risks',
                            'Low stock',
                            'EMI reminders',
                            'Festival planning',
                            'Weather impact',
                            'Overdue credit',
                            'Price changes',
                          ].map((a) => {
                            const on = form.alerts.includes(a)
                            return (
                              <button
                                key={a}
                                onClick={() => toggleAlert(a)}
                                aria-pressed={on}
                                className={cn(
                                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                                  on
                                    ? 'border-brand-300 bg-brand-50 text-brand-700'
                                    : 'border-line bg-white text-ink-muted hover:border-brand-200',
                                )}
                              >
                                {on ? <Check className="h-3 w-3" strokeWidth={3} aria-hidden /> : null}
                                {a}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      <InfoNote icon={Sparkles}>
                        Your first forecast will generate as soon as setup completes. With the demo
                        dataset that is 26 months of history — about four seconds of model time.
                      </InfoNote>
                    </>
                  ) : null}
                </div>

                <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
                  <Button variant="ghost" onClick={back} icon={<ArrowLeft className="h-4 w-4" />}>
                    Back
                  </Button>
                  <Button
                    size="lg"
                    onClick={next}
                    loading={saving}
                    iconRight={saving ? undefined : <ArrowRight className="h-4 w-4" />}
                  >
                    {step === STEPS.length - 1 ? 'Finish setup' : 'Continue'}
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}

const STEP_COPY = [
  'These details label every invoice and report you generate, and set the peer group your health score is benchmarked against.',
  'Location drives the weather and festival models. GST details flow straight into your invoices and filing pack.',
  'The opening position anchors your first forecast. You can refine these numbers any time from Settings.',
  'FinPulse models EMIs as committed outflows, so a repayment never surprises your cash projection.',
  'Pick the language you want the interface and voice assistant to use, and choose which alerts reach you.',
]

function InfoNote({
  children,
  icon: Icon = Sparkles,
}: {
  children: React.ReactNode
  icon?: React.ComponentType<{ className?: string }>
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50/50 p-4">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
      <p className="text-[12.5px] leading-relaxed text-ink-muted text-pretty">{children}</p>
    </div>
  )
}
