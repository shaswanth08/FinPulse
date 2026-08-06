import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Bell,
  Building2,
  Check,
  Database,
  Globe,
  Landmark,
  Save,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, SeverityBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Avatar } from '../../components/ui/Avatar'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { Input, Select, Textarea, Toggle } from '../../components/ui/FormControls'
import { useApp } from '../../store/useApp'
import { business, team } from '../../data/business'
import { loans } from '../../data/finance'
import { cn, inr, longDate } from '../../lib/utils'

const SECTIONS = [
  { id: 'business', label: 'Business profile', icon: Building2 },
  { id: 'team', label: 'Team & access', icon: Users },
  { id: 'finance', label: 'Financial settings', icon: Landmark },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'language', label: 'Language & region', icon: Globe },
  { id: 'data', label: 'Data & privacy', icon: ShieldCheck },
] as const

type SectionId = (typeof SECTIONS)[number]['id']

export default function Settings() {
  const { push } = useToast()
  const { session, updateSession } = useApp()
  const [section, setSection] = useState<SectionId>('business')
  const [dirty, setDirty] = useState(false)

  const [form, setForm] = useState({
    name: business.name,
    legalName: business.legalName,
    type: business.type,
    address: business.address,
    city: business.city,
    state: business.state,
    pincode: business.pincode,
    gstin: business.gstin,
    fssai: business.fssai,
    phone: business.ownerPhone,
    email: business.ownerEmail,
    openingBalance: '342580',
    operatingFloor: '240000',
    fiscalYear: business.fiscalYear,
    currency: 'INR',
    creditDefaultDays: '15',
    creditDefaultLimit: '25000',
  })

  const [alerts, setAlerts] = useState<Record<string, boolean>>({
    'Cash flow risk warnings': true,
    'Low stock alerts': true,
    'EMI reminders': true,
    'Festival planning': true,
    'Weather impact': true,
    'Overdue credit reminders': true,
    'AI recommendations': true,
    'Daily closing summary': false,
    'Weekly performance digest': true,
  })

  const [privacy, setPrivacy] = useState<Record<string, boolean>>({
    'Share anonymised benchmarks': true,
    'Improve models with my data': false,
    'Two-factor authentication': false,
    'Session activity logging': true,
  })

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setDirty(true)
  }

  const save = () => {
    setDirty(false)
    updateSession({ businessName: form.name, email: form.email })
    push({ tone: 'success', title: 'Settings saved', body: 'Changes applied. Models will use the new values on the next refresh.' })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        subtitle="Business profile, team access, financial parameters and privacy — the values every model reads from."
        actions={
          <Button icon={<Save className="h-4 w-4" />} disabled={!dirty} onClick={save}>
            {dirty ? 'Save changes' : 'Saved'}
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[236px_1fr]">
        <nav className="h-fit rounded-3xl border border-white/70 bg-white/85 p-2 shadow-card backdrop-blur-xl" aria-label="Settings sections">
          <ul className="space-y-0.5">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => setSection(s.id)}
                  aria-current={section === s.id}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition-colors',
                    section === s.id ? 'bg-brand-50 text-brand-700' : 'text-ink-muted hover:bg-black/[0.035] hover:text-ink',
                  )}
                >
                  <s.icon className={cn('h-4 w-4 shrink-0', section === s.id ? 'text-brand-600' : 'text-ink-soft')} />
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <motion.div key={section} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          {section === 'business' ? (
            <Card>
              <CardHeader title="Business profile" subtitle="Appears on every invoice and report you generate" />
              <CardBody className="space-y-5 pt-0">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Business name" value={form.name} onChange={set('name')} />
                  <Input label="Registered legal name" value={form.legalName} onChange={set('legalName')} />
                </div>
                <Select
                  label="Business type"
                  value={form.type}
                  onChange={set('type')}
                  options={[
                    'Retail — Grocery & Provisions',
                    'Retail — General Store',
                    'Wholesale & Distribution',
                    'Restaurant / Food Service',
                  ].map((t) => ({ value: t, label: t }))}
                />
                <Textarea label="Shop address" value={form.address} onChange={set('address')} rows={2} />
                <div className="grid gap-4 sm:grid-cols-3">
                  <Input label="City" value={form.city} onChange={set('city')} />
                  <Input label="State" value={form.state} onChange={set('state')} />
                  <Input label="PIN code" value={form.pincode} onChange={set('pincode')} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="GSTIN" value={form.gstin} onChange={set('gstin')} />
                  <Input label="FSSAI licence" value={form.fssai} onChange={set('fssai')} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Contact number" value={form.phone} onChange={set('phone')} />
                  <Input label="Email" type="email" value={form.email} onChange={set('email')} />
                </div>
                <div className="rounded-2xl border border-brand-100 bg-brand-50/50 p-4">
                  <p className="text-[12.5px] leading-relaxed text-ink-muted text-pretty">
                    Your city drives the weather and festival models. Changing it re-trains those
                    features against the new region on the next overnight refresh.
                  </p>
                </div>
              </CardBody>
            </Card>
          ) : null}

          {section === 'team' ? (
            <Card>
              <CardHeader
                title="Team & access"
                subtitle="Who can see and change what"
                action={<Button size="sm" variant="outline">Invite member</Button>}
              />
              <CardBody className="pt-0">
                <ul className="space-y-2.5">
                  {team.map((m) => (
                    <li key={m.name} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-4">
                      <Avatar name={m.name} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-semibold text-ink">{m.name}</p>
                        <p className="text-[11.5px] text-ink-soft num">
                          {m.role} · {m.phone}
                        </p>
                      </div>
                      <Badge tone={m.access === 'Full access' ? 'brand' : 'neutral'}>{m.access}</Badge>
                      <span className="text-[11.5px] text-ink-soft">since {new Date(m.since).getFullYear()}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 rounded-2xl border border-line bg-canvas/60 p-4">
                  <SectionLabel>Access levels</SectionLabel>
                  <dl className="mt-3 space-y-2.5">
                    {[
                      ['Full access', 'Everything including forecasts, loans and settings'],
                      ['Billing only', 'Create sales and invoices; no financial or AI modules'],
                      ['Inventory only', 'Stock, suppliers and purchase orders'],
                    ].map(([k, v]) => (
                      <div key={k} className="flex flex-wrap items-baseline gap-2">
                        <dt className="text-[12.5px] font-semibold text-ink">{k}</dt>
                        <dd className="text-[12px] text-ink-muted">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </CardBody>
            </Card>
          ) : null}

          {section === 'finance' ? (
            <div className="space-y-4">
              <Card>
                <CardHeader title="Financial parameters" subtitle="The thresholds the risk engine measures against" />
                <CardBody className="space-y-5 pt-0">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Opening cash balance"
                      value={form.openingBalance}
                      onChange={set('openingBalance')}
                      suffix="₹"
                      hint={inr(Number(form.openingBalance) || 0)}
                    />
                    <Input
                      label="Operating cash floor"
                      value={form.operatingFloor}
                      onChange={set('operatingFloor')}
                      suffix="₹"
                      hint="Risk fires below this"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Fiscal year" value={form.fiscalYear} onChange={set('fiscalYear')} />
                    <Select
                      label="Currency"
                      value={form.currency}
                      onChange={set('currency')}
                      options={[{ value: 'INR', label: 'Indian Rupee (₹)' }]}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Default credit period"
                      value={form.creditDefaultDays}
                      onChange={set('creditDefaultDays')}
                      suffix="days"
                    />
                    <Input
                      label="Default credit limit"
                      value={form.creditDefaultLimit}
                      onChange={set('creditDefaultLimit')}
                      suffix="₹"
                    />
                  </div>
                  <div className="rounded-2xl border border-[#FBE7BC] bg-[#FFF6E2]/60 p-4">
                    <p className="text-[12.5px] font-semibold text-ink">The operating floor matters</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-ink-muted text-pretty">
                      Set it to the minimum cash you need to cover a normal fortnight of trading plus
                      committed EMIs. Too low and the risk engine misses genuine shortfalls; too high
                      and it cries wolf.
                    </p>
                  </div>
                </CardBody>
              </Card>

              <Card>
                <CardHeader title="Linked loans" subtitle="Modelled as committed outflow in every forecast" />
                <CardBody className="pt-0">
                  <ul className="space-y-2.5">
                    {loans.map((l) => (
                      <li key={l.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-4">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                          <Landmark className="h-4 w-4" aria-hidden />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-semibold text-ink">{l.lender}</p>
                          <p className="text-[11.5px] text-ink-soft num">
                            {l.type} · {l.interestRate}% · {l.accountNo}
                          </p>
                        </div>
                        <span className="text-[13px] font-semibold text-ink num">{inr(l.emi)}/mo</span>
                        {l.status === 'closed' ? <Badge tone="good">Closed</Badge> : <Badge tone="brand">Active</Badge>}
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>
            </div>
          ) : null}

          {section === 'alerts' ? (
            <Card>
              <CardHeader title="Alerts" subtitle="Delivered on WhatsApp and in the app" />
              <CardBody className="divide-y divide-line-soft pt-0">
                {Object.entries(alerts).map(([key, value]) => (
                  <Toggle
                    key={key}
                    label={key}
                    checked={value}
                    onChange={(v) => {
                      setAlerts((a) => ({ ...a, [key]: v }))
                      setDirty(true)
                    }}
                    description={ALERT_COPY[key]}
                  />
                ))}
              </CardBody>
            </Card>
          ) : null}

          {section === 'language' ? (
            <Card>
              <CardHeader title="Language & region" subtitle="Interface, voice assistant and number formatting" />
              <CardBody className="space-y-5 pt-0">
                <div>
                  <SectionLabel>Interface language</SectionLabel>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                    {(['English', 'தமிழ்', 'हिन्दी'] as const).map((l) => (
                      <button
                        key={l}
                        onClick={() => {
                          updateSession({ language: l })
                          setDirty(true)
                        }}
                        className={cn(
                          'rounded-xl border px-4 py-3 text-left transition-colors',
                          session.language === l
                            ? 'border-brand-300 bg-brand-50 ring-4 ring-brand-500/10'
                            : 'border-line bg-white hover:border-brand-200',
                        )}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-semibold text-ink">{l}</span>
                          {session.language === l ? <Check className="h-3.5 w-3.5 text-brand-600" strokeWidth={3} /> : null}
                        </span>
                        <span className="mt-0.5 block text-[11.5px] text-ink-soft">
                          {l === 'English' ? 'Default' : 'Interface + voice'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Select
                    label="Number format"
                    options={[
                      { value: 'in', label: 'Indian (1,24,500)' },
                      { value: 'intl', label: 'International (124,500)' },
                    ]}
                  />
                  <Select
                    label="Date format"
                    options={[
                      { value: 'dmy', label: 'DD/MM/YYYY' },
                      { value: 'mdy', label: 'MM/DD/YYYY' },
                    ]}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Select
                    label="Time zone"
                    options={[{ value: 'ist', label: 'India Standard Time (UTC+5:30)' }]}
                  />
                  <Select
                    label="Week starts on"
                    options={[
                      { value: 'mon', label: 'Monday' },
                      { value: 'sun', label: 'Sunday' },
                    ]}
                  />
                </div>
              </CardBody>
            </Card>
          ) : null}

          {section === 'data' ? (
            <div className="space-y-4">
              <Card>
                <CardHeader title="Privacy & security" icon={<ShieldCheck className="h-4 w-4" />} />
                <CardBody className="divide-y divide-line-soft pt-0">
                  {Object.entries(privacy).map(([key, value]) => (
                    <Toggle
                      key={key}
                      label={key}
                      checked={value}
                      onChange={(v) => {
                        setPrivacy((p) => ({ ...p, [key]: v }))
                        setDirty(true)
                      }}
                      description={PRIVACY_COPY[key]}
                    />
                  ))}
                </CardBody>
              </Card>

              <Card>
                <CardHeader title="Your data" subtitle="Export or remove everything at any time" icon={<Database className="h-4 w-4" />} />
                <CardBody className="pt-0">
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      { label: 'Records stored', value: '18,204' },
                      { label: 'History', value: '26 months' },
                      { label: 'Region', value: 'Mumbai (ap-south-1)' },
                    ].map((s) => (
                      <div key={s.label} className="rounded-2xl border border-line bg-canvas/60 p-4">
                        <p className="text-[11.5px] text-ink-soft">{s.label}</p>
                        <p className="mt-1 text-[15px] font-bold text-ink num">{s.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <Button
                      variant="outline"
                      onClick={() => push({ tone: 'success', title: 'Export queued', body: 'A full data archive will be emailed within 10 minutes.' })}
                    >
                      Export all data
                    </Button>
                    <Button
                      variant="ghost"
                      icon={<Trash2 className="h-4 w-4" />}
                      className="text-status-critical hover:bg-[#FDECEC]"
                      onClick={() => push({ tone: 'warning', title: 'Confirm by email', body: 'Account deletion requires confirmation from the registered email address.' })}
                    >
                      Delete account
                    </Button>
                  </div>

                  <div className="mt-5 rounded-2xl border border-line bg-white p-4">
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity="good" label="Encrypted" />
                      <span className="text-[12px] text-ink-soft num">
                        Last security review {longDate('2026-07-14')}
                      </span>
                    </div>
                    <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink-muted text-pretty">
                      Data is encrypted in transit and at rest, stored in the Mumbai region, and never
                      used to train shared models unless you explicitly opt in above.
                    </p>
                  </div>
                </CardBody>
              </Card>
            </div>
          ) : null}
        </motion.div>
      </div>
    </div>
  )
}

const ALERT_COPY: Record<string, string> = {
  'Cash flow risk warnings': 'When projected cash breaches your operating floor inside the forecast horizon.',
  'Low stock alerts': 'When a SKU crosses its reorder point or drops below the supplier lead time in cover.',
  'EMI reminders': 'Five days before each instalment, with the projected coverage ratio.',
  'Festival planning': 'When a festival enters its preparation window and the stock plan is ready.',
  'Weather impact': 'When the forecast implies a material change to footfall or perishable demand.',
  'Overdue credit reminders': 'When an account crosses 30 days, with a draft message ready to send.',
  'AI recommendations': 'When a new recommendation with material rupee impact is generated.',
  'Daily closing summary': "The day's takings, bill count and payment mix at closing time.",
  'Weekly performance digest': 'Week-over-week movement with variance notes, Monday mornings.',
}

const PRIVACY_COPY: Record<string, string> = {
  'Share anonymised benchmarks': 'Contributes aggregate figures to the peer comparison in your health score. No identifiable data leaves your account.',
  'Improve models with my data': 'Off by default. Your transactions are never used to train shared models unless you turn this on.',
  'Two-factor authentication': 'Requires an OTP on every new device sign-in.',
  'Session activity logging': 'Records which team member did what, visible in the activity feed.',
}
