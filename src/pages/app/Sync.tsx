import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Check,
  CloudOff,
  CloudUpload,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { MetricCard, MetricGrid, MetricGridItem } from '../../components/dashboard/MetricCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, SeverityBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { PageHeader, SectionLabel } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/useToast'
import { Meter } from '../../components/charts/Charts'
import { Toggle } from '../../components/ui/FormControls'
import { useApp } from '../../store/useApp'
import { syncQueue, syncStatus } from '../../data/system'
import { SERIES_HEX, STATUS_HEX } from '../../lib/viz'
import { cn, timeAgo } from '../../lib/utils'

const STATUS_META = {
  pending: { tone: 'warning' as const, label: 'Queued' },
  syncing: { tone: 'info' as const, label: 'Syncing' },
  synced: { tone: 'good' as const, label: 'Synced' },
}

export default function Sync() {
  const { push } = useToast()
  const { online, setOnline } = useApp()
  const [syncing, setSyncing] = useState(false)
  const [queue, setQueue] = useState(syncQueue)
  const [prefs, setPrefs] = useState({
    'Sync on mobile data': true,
    'Auto-sync when connected': true,
    'Keep 30 days offline': true,
    'Compress before upload': false,
  })

  const pending = queue.filter((q) => q.status !== 'synced')

  const runSync = () => {
    if (!online) {
      push({ tone: 'warning', title: 'No connection', body: 'Records stay queued locally and sync automatically when you reconnect.' })
      return
    }
    setSyncing(true)
    setTimeout(() => {
      setQueue((q) => q.map((x) => ({ ...x, status: 'synced' as const })))
      setSyncing(false)
      push({ tone: 'success', title: 'All records synced', body: `${pending.length} queued records uploaded and reconciled with no conflicts.` })
    }, 1600)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Offline Sync"
        subtitle="Billing, expense capture and stock updates all work without a connection. Records queue locally with conflict detection and reconcile the moment you are back online."
        actions={
          <>
            <Button
              variant="outline"
              icon={online ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
              onClick={() => {
                setOnline(!online)
                push({
                  tone: online ? 'warning' : 'success',
                  title: online ? 'Simulating offline' : 'Back online',
                  body: online
                    ? 'New records will queue locally. Everything in the app keeps working.'
                    : 'Queued records will sync automatically.',
                })
              }}
            >
              {online ? 'Simulate offline' : 'Reconnect'}
            </Button>
            <Button icon={<RefreshCw className="h-4 w-4" />} loading={syncing} onClick={runSync} disabled={pending.length === 0}>
              Sync now
            </Button>
          </>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          'flex flex-col gap-4 rounded-3xl border p-5 sm:flex-row sm:items-center',
          online ? 'border-grow-200 bg-grow-50/60' : 'border-[#FBE7BC] bg-[#FFF6E2]/60',
        )}
      >
        <span
          className={cn(
            'grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white shadow-sm',
            online ? 'text-grow-600' : 'text-[#B87A00]',
          )}
        >
          {online ? <Wifi className="h-5 w-5" aria-hidden /> : <CloudOff className="h-5 w-5" aria-hidden />}
        </span>
        <div className="min-w-0 flex-1">
          <SeverityBadge severity={online ? 'good' : 'warning'} label={online ? 'Connected' : 'Working offline'} />
          <p className="mt-2 text-[14.5px] font-semibold leading-snug text-ink">
            {online
              ? pending.length > 0
                ? `${pending.length} records waiting to sync`
                : 'Everything is up to date'
              : 'Offline — records are queuing locally'}
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-muted text-pretty">
            {online
              ? `Last synced ${timeAgo(syncStatus.lastSync)}. ${syncStatus.conflictsResolved} conflicts in the last 30 days.`
              : 'Billing, expenses and stock updates continue to work. Nothing is lost — everything reconciles on reconnect.'}
          </p>
        </div>
      </motion.div>

      <MetricGrid>
        <MetricGridItem>
          <MetricCard
            label="Records stored locally"
            value={syncStatus.localRecords}
            format={(n) => Math.round(n).toLocaleString('en-IN')}
            accent={SERIES_HEX[0]}
            icon={<HardDrive className="h-4 w-4" />}
            footer={`${syncStatus.cacheSize} of device storage`}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Pending upload"
            value={pending.length}
            format={(n) => String(Math.round(n))}
            accent={pending.length ? STATUS_HEX.warning : STATUS_HEX.good}
            icon={<CloudUpload className="h-4 w-4" />}
            footer={pending.length ? 'Will sync automatically' : 'Queue is empty'}
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Offline capacity"
            value={syncStatus.offlineDaysSupported}
            format={(n) => `${Math.round(n)} days`}
            accent={SERIES_HEX[1]}
            footer="Of continuous offline operation supported"
          />
        </MetricGridItem>
        <MetricGridItem>
          <MetricCard
            label="Sync conflicts"
            value={syncStatus.conflictsResolved}
            format={(n) => String(Math.round(n))}
            accent={STATUS_HEX.good}
            icon={<ShieldCheck className="h-4 w-4" />}
            footer="Last 30 days — resolved without data loss"
          />
        </MetricGridItem>
      </MetricGrid>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Sync queue"
            subtitle="Records captured on this device, newest first"
            action={
              pending.length > 0 ? <Badge tone="warning">{pending.length} pending</Badge> : <Badge tone="good">Clear</Badge>
            }
          />
          <CardBody className="pt-0">
            <ul className="space-y-2.5">
              {queue.map((q, i) => {
                const meta = STATUS_META[q.status]
                return (
                  <motion.li
                    key={q.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.35 }}
                    className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-4"
                  >
                    <span
                      className={cn(
                        'grid h-9 w-9 shrink-0 place-items-center rounded-xl',
                        q.status === 'synced' ? 'bg-grow-100 text-grow-700' : 'bg-brand-50 text-brand-600',
                      )}
                    >
                      {q.status === 'synced' ? (
                        <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
                      ) : q.status === 'syncing' ? (
                        <motion.span animate={{ rotate: 360 }} transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}>
                          <RefreshCw className="h-4 w-4" aria-hidden />
                        </motion.span>
                      ) : (
                        <CloudUpload className="h-4 w-4" aria-hidden />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-ink">{q.label}</p>
                      <p className="text-[11.5px] text-ink-soft num">
                        {q.type} · {timeAgo(q.capturedAt)} · {q.size}
                      </p>
                    </div>
                    <SeverityBadge severity={meta.tone} label={meta.label} />
                  </motion.li>
                )
              })}
            </ul>
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Local storage" icon={<HardDrive className="h-4 w-4" />} />
            <CardBody className="pt-0">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[12.5px] text-ink-muted">Used</span>
                <span className="text-[13px] font-semibold text-ink num">{syncStatus.cacheSize} / 100 MB</span>
              </div>
              <div className="mt-2">
                <Meter value={14.8} tone="brand" height={8} />
              </div>
              <ul className="mt-4 space-y-2.5 border-t border-line-soft pt-3.5">
                {[
                  ['Transactions', '9.2 MB'],
                  ['Product catalogue', '2.1 MB'],
                  ['Customers & credit', '1.4 MB'],
                  ['Cached forecasts', '2.1 MB'],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-baseline justify-between gap-4">
                    <span className="text-[12px] text-ink-muted">{k}</span>
                    <span className="text-[12px] font-semibold text-ink num">{v}</span>
                  </li>
                ))}
              </ul>
              <Button
                size="sm"
                variant="outline"
                className="mt-4 w-full"
                onClick={() => push({ tone: 'success', title: 'Cache cleared', body: 'Synced records removed from local storage. Nothing pending was touched.' })}
              >
                Clear synced cache
              </Button>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Sync preferences" />
            <CardBody className="divide-y divide-line-soft pt-0">
              {Object.entries(prefs).map(([key, value]) => (
                <Toggle key={key} label={key} checked={value} onChange={(v) => setPrefs((p) => ({ ...p, [key]: v }))} />
              ))}
            </CardBody>
          </Card>

          <div className="rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
            <SectionLabel className="text-brand-700">How conflicts are handled</SectionLabel>
            <p className="mt-2.5 text-[12px] leading-relaxed text-ink-muted text-pretty">
              Every record carries a device ID and a monotonic local timestamp. When two devices touch
              the same entity, FinPulse keeps both versions and applies a last-writer-wins merge on
              non-financial fields, while any conflicting monetary value is surfaced for you to
              resolve rather than silently overwritten.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
