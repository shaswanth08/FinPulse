import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bell, BellOff, Check, ChevronRight, Settings } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Badge, SeverityBadge } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Tabs } from '../../components/ui/Tabs'
import { Toggle } from '../../components/ui/FormControls'
import { useApp } from '../../store/useApp'
import { activityFeed } from '../../data/system'
import { cn, timeAgo } from '../../lib/utils'
import type { Severity } from '../../data/types'

type Filter = 'all' | 'unread' | 'critical'

const CHANNEL_LABEL: Record<string, string> = {
  EMI: 'Loan',
  Inventory: 'Inventory',
  'Cash Flow': 'Cash flow',
  Festival: 'Festival',
  Weather: 'Weather',
  AI: 'AI insight',
  Credit: 'Credit',
  System: 'System',
}

export default function Notifications() {
  const { notifications, unreadCount, markRead, markAllRead } = useApp()
  const [filter, setFilter] = useState<Filter>('all')
  const [prefs, setPrefs] = useState<Record<string, boolean>>({
    'Cash flow risks': true,
    'Low stock alerts': true,
    'EMI reminders': true,
    'Festival planning': true,
    'Weather impact': true,
    'Overdue credit': true,
    'AI recommendations': true,
    'Daily summary': false,
  })

  const visible = useMemo(
    () =>
      notifications.filter((n) => {
        if (filter === 'unread') return !n.read
        if (filter === 'critical') return n.severity === 'critical' || n.severity === 'serious'
        return true
      }),
    [notifications, filter],
  )

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications"
        subtitle="Everything the engine surfaced, ranked by urgency. Each alert links straight to the module where you can act on it."
        actions={
          unreadCount > 0 ? (
            <Button variant="outline" icon={<Check className="h-4 w-4" />} onClick={markAllRead}>
              Mark all read
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader
            title="Inbox"
            subtitle={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
            icon={<Bell className="h-4 w-4" />}
          />
          <div className="px-5 sm:px-6">
            <Tabs
              value={filter}
              onChange={setFilter}
              tabs={[
                { value: 'all', label: 'All', count: notifications.length },
                { value: 'unread', label: 'Unread', count: unreadCount },
                {
                  value: 'critical',
                  label: 'Needs action',
                  count: notifications.filter((n) => n.severity === 'critical' || n.severity === 'serious').length,
                },
              ]}
            />
          </div>
          <CardBody className="pt-4">
            {visible.length === 0 ? (
              <EmptyState
                icon={<BellOff className="h-6 w-6" />}
                title="Nothing here"
                description={
                  filter === 'unread'
                    ? 'Every notification has been read. New alerts generate after the 6:00 AM model refresh.'
                    : 'No notifications match this filter.'
                }
              />
            ) : (
              <ul className="space-y-2.5">
                {visible.map((n, i) => (
                  <motion.li
                    key={n.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.35 }}
                  >
                    <Link
                      to={n.href ?? '#'}
                      onClick={() => markRead(n.id)}
                      className={cn(
                        'group flex gap-3.5 rounded-2xl border p-4 transition-[border-color,box-shadow] duration-200 hover:border-brand-200 hover:shadow-card',
                        n.read ? 'border-line bg-white' : 'border-brand-100 bg-brand-50/30',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                          n.read ? 'bg-transparent' : 'bg-brand-600',
                        )}
                        aria-hidden
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <SeverityBadge severity={n.severity as Severity} label={CHANNEL_LABEL[n.channel] ?? n.channel} />
                          <span className="text-[11.5px] text-ink-soft">{timeAgo(n.time)}</span>
                        </div>
                        <p className="mt-1.5 text-[14px] font-semibold leading-snug text-ink text-pretty">
                          {n.title}
                        </p>
                        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted text-pretty">{n.body}</p>
                      </div>
                      <ChevronRight
                        className="mt-1 h-4 w-4 shrink-0 text-ink-faint transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </Link>
                  </motion.li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Alert preferences" subtitle="Which signals reach you" icon={<Settings className="h-4 w-4" />} />
            <CardBody className="divide-y divide-line-soft pt-0">
              {Object.entries(prefs).map(([key, value]) => (
                <Toggle
                  key={key}
                  label={key}
                  checked={value}
                  onChange={(v) => setPrefs((p) => ({ ...p, [key]: v }))}
                />
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Recent activity" subtitle="What happened in the account" />
            <CardBody className="pt-0">
              <ul className="space-y-3.5">
                {activityFeed.map((a, i) => (
                  <motion.li
                    key={a.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.35 }}
                    className="relative pl-5"
                  >
                    <span
                      className="absolute left-0 top-1.5 h-2 w-2 rounded-full"
                      style={{ background: a.kind === 'ai' ? '#6C3EF4' : a.kind === 'sale' ? '#0CA30C' : '#8C8CA6' }}
                      aria-hidden
                    />
                    {i < activityFeed.length - 1 ? (
                      <span className="absolute left-[3px] top-4 h-full w-px bg-line" aria-hidden />
                    ) : null}
                    <p className="text-[12.5px] leading-snug text-ink text-pretty">{a.action}</p>
                    <p className="mt-0.5 text-[11px] text-ink-soft">
                      {a.actor} · {timeAgo(a.time)}
                    </p>
                  </motion.li>
                ))}
              </ul>
            </CardBody>
          </Card>

          <div className="rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
            <Badge tone="brand">Alert design</Badge>
            <p className="mt-2.5 text-[12px] leading-relaxed text-ink-muted text-pretty">
              FinPulse only alerts when there is something to do about it. Every notification links to
              the screen where the decision gets made, and each one carries the severity and the
              window in which acting still helps.
            </p>
            <ButtonLink to="/app/settings" size="sm" variant="outline" className="mt-3">
              Open full settings
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  )
}
