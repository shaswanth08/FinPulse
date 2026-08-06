import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { motion } from 'framer-motion'
import { Copy, Download, IndianRupee, QrCode, Share2, Smartphone, Store } from 'lucide-react'
import { Card, CardBody } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { Tabs } from '../../components/ui/Tabs'
import { useToast } from '../../components/ui/useToast'
import { QrCard } from '../../components/ui/QrCard'
import { Input } from '../../components/ui/FormControls'
import { qrTargets } from '../../config/links'
import { business } from '../../data/business'
import { invoices, invoiceTotal, invoiceBalance } from '../../data/transactions'
import { inr } from '../../lib/utils'

type Tab = 'payment' | 'share' | 'store'

const UPI_ID = 'ravigrocery@upi'

function upiUri(amount: number, note: string) {
  const params = new URLSearchParams({
    pa: UPI_ID,
    pn: business.legalName,
    cu: 'INR',
    ...(amount > 0 ? { am: String(amount) } : {}),
    ...(note ? { tn: note } : {}),
  })
  return `upi://pay?${params.toString()}`
}

export default function QrCenter() {
  const { push } = useToast()
  const [tab, setTab] = useState<Tab>('payment')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')

  const numericAmount = Number(amount) || 0
  const paymentUri = upiUri(numericAmount, note)

  const openInvoices = invoices.filter((i) => invoiceBalance(i) > 0).slice(0, 5)

  const copy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text)
    push({ tone: 'success', title: 'Copied', body: `${label} copied to the clipboard.` })
  }

  const downloadSvg = (id: string, filename: string) => {
    const svg = document.getElementById(id)
    if (!svg) return
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
    push({ tone: 'success', title: 'Downloaded', body: `${filename} saved. Print it or share it directly.` })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="QR Center"
        subtitle="Collect payments over UPI, share the product, and put a scannable code on your counter — all generated live, nothing hard-coded."
      />

      <Card>
        <div className="px-5 pt-2 sm:px-6">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'payment', label: 'Collect payment' },
              { value: 'share', label: 'Share FinPulse' },
              { value: 'store', label: 'Store codes' },
            ]}
          />
        </div>

        <CardBody className="pt-5">
          {/* ------------------------------------------------- payment */}
          {tab === 'payment' ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <SectionLabel>Payment details</SectionLabel>
                <div className="mt-3 space-y-4">
                  <Input
                    label="Amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    inputMode="decimal"
                    suffix="₹"
                    placeholder="Leave blank for any amount"
                    hint={numericAmount > 0 ? inr(numericAmount) : 'Customer enters the amount'}
                    icon={<IndianRupee className="h-4 w-4" />}
                  />
                  <Input
                    label="Reference note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="INV-2026-0842"
                    hint="Optional — shows in the customer's UPI app"
                  />
                </div>

                <div className="mt-5">
                  <SectionLabel>Or bill an open invoice</SectionLabel>
                  <ul className="mt-3 space-y-2">
                    {openInvoices.map((inv) => (
                      <li key={inv.id}>
                        <button
                          onClick={() => {
                            setAmount(String(invoiceBalance(inv)))
                            setNote(inv.id)
                          }}
                          className="flex w-full items-center gap-3 rounded-xl border border-line bg-white px-3.5 py-2.5 text-left transition-colors hover:border-brand-200 hover:bg-brand-50/50"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[12.5px] font-medium text-ink">
                              {inv.customerName}
                            </span>
                            <span className="block text-[11px] text-ink-soft num">
                              {inv.id} · total {inr(invoiceTotal(inv))}
                            </span>
                          </span>
                          <span className="shrink-0 text-[13px] font-semibold text-ink num">
                            {inr(invoiceBalance(inv))}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 rounded-2xl border border-line bg-canvas/60 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] text-ink-soft">UPI ID</p>
                      <p className="mt-0.5 text-[13.5px] font-semibold text-ink num">{UPI_ID}</p>
                    </div>
                    <Button size="sm" variant="ghost" icon={<Copy className="h-3.5 w-3.5" />} onClick={() => copy(UPI_ID, 'UPI ID')}>
                      Copy
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center rounded-3xl border border-line bg-gradient-to-b from-white to-canvas p-6">
                <motion.div
                  key={paymentUri}
                  initial={{ scale: 0.96, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-brand-100 bg-white p-5 shadow-card"
                >
                  <QRCodeSVG
                    id="upi-qr"
                    value={paymentUri}
                    size={192}
                    level="M"
                    marginSize={0}
                    bgColor="#FFFFFF"
                    fgColor="#0B0B14"
                    title="UPI payment QR code"
                  />
                </motion.div>

                <p className="mt-5 text-[15px] font-bold tracking-[-0.02em] text-ink num">
                  {numericAmount > 0 ? inr(numericAmount) : 'Any amount'}
                </p>
                <p className="mt-1 text-[12.5px] text-ink-muted">{business.legalName}</p>
                {note ? <p className="mt-0.5 text-[11.5px] text-ink-soft">Ref: {note}</p> : null}

                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    icon={<Download className="h-3.5 w-3.5" />}
                    onClick={() => downloadSvg('upi-qr', 'finpulse-upi-qr.svg')}
                  >
                    Download
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    icon={<Share2 className="h-3.5 w-3.5" />}
                    onClick={() => copy(paymentUri, 'Payment link')}
                  >
                    Copy link
                  </Button>
                </div>

                <p className="mt-5 flex items-center gap-1.5 text-[11px] text-ink-soft">
                  <Smartphone className="h-3 w-3" aria-hidden />
                  Works with GPay, PhonePe, Paytm and any UPI app
                </p>
              </div>
            </div>
          ) : null}

          {/* ------------------------------------------------- share */}
          {tab === 'share' ? (
            <div>
              <p className="max-w-2xl text-[13.5px] leading-relaxed text-ink-muted text-pretty">
                Scannable codes for the running demo, the source repository, the documentation and the
                walkthrough video. Each is generated from the live URL at render time.
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {qrTargets.map((t) => (
                  <QrCard key={t.id} label={t.label} description={t.description} url={t.url()} accent={t.accent} />
                ))}
              </div>
            </div>
          ) : null}

          {/* ------------------------------------------------- store */}
          {tab === 'store' ? (
            <div className="grid gap-4 md:grid-cols-3">
              {[
                {
                  title: 'Counter payment code',
                  description: 'Print and mount at the till. Customers scan and enter any amount.',
                  value: upiUri(0, ''),
                  icon: IndianRupee,
                  accent: '#6C3EF4',
                },
                {
                  title: 'Store profile',
                  description: 'Address, hours and phone — for the shopfront window.',
                  value: `MECARD:N:${business.legalName};TEL:${business.ownerPhone};ADR:${business.address}, ${business.city} ${business.pincode};NOTE:${business.storeHours};`,
                  icon: Store,
                  accent: '#0D9488',
                },
                {
                  title: 'WhatsApp orders',
                  description: 'Scan to start a WhatsApp order with the shop directly.',
                  value: `https://wa.me/${business.ownerPhone.replace(/\D/g, '')}?text=${encodeURIComponent('Hi, I would like to place an order')}`,
                  icon: Smartphone,
                  accent: '#16A34A',
                },
              ].map((c, i) => (
                <motion.div
                  key={c.title}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07, duration: 0.4 }}
                  className="flex flex-col items-center rounded-3xl border border-line bg-white p-6 text-center"
                >
                  <span
                    className="grid h-10 w-10 place-items-center rounded-2xl text-white"
                    style={{ background: c.accent }}
                  >
                    <c.icon className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="mt-5 rounded-2xl border p-3.5" style={{ borderColor: `${c.accent}33`, background: `${c.accent}0A` }}>
                    <QRCodeSVG
                      id={`store-qr-${i}`}
                      value={c.value}
                      size={148}
                      level="M"
                      marginSize={0}
                      bgColor="transparent"
                      fgColor="#0B0B14"
                      title={`QR code for ${c.title}`}
                    />
                  </div>
                  <p className="mt-4 text-[14px] font-semibold tracking-[-0.01em] text-ink">{c.title}</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted text-pretty">{c.description}</p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-4"
                    icon={<Download className="h-3.5 w-3.5" />}
                    onClick={() => downloadSvg(`store-qr-${i}`, `${c.title.toLowerCase().replace(/\s+/g, '-')}.svg`)}
                  >
                    Download
                  </Button>
                </motion.div>
              ))}
            </div>
          ) : null}
        </CardBody>
      </Card>

      <div className="flex flex-wrap items-center gap-3 rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
        <QrCode className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />
        <p className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-ink-muted text-pretty">
          Every code here is generated in the browser from live data — no image files, no external
          service. Payments scanned through the counter code reconcile against open invoices
          automatically when the reference note matches.
        </p>
        <Badge tone="brand">Live generation</Badge>
      </div>
    </div>
  )
}
