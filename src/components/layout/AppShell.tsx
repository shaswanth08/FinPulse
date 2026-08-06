import { AnimatePresence, motion } from 'framer-motion'
import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  Check,
  ChevronDown,
  CloudOff,
  LogOut,
  Menu,
  Mic,
  Search,
  Settings,
  Sparkles,
  UserCircle,
  Wifi,
  X,
} from 'lucide-react'
import { navigation } from '../../config/navigation'
import { useApp } from '../../store/useApp'
import { business } from '../../data/business'
import { cn, timeAgo } from '../../lib/utils'
import { Logo, LogoMark } from './Logo'
import { CommandPalette } from './CommandPalette'
import { RouteFallback } from './RouteFallback'
import { Avatar } from '../ui/Avatar'
import { SeverityBadge } from '../ui/Badge'
import type { Severity } from '../../data/types'

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { unreadCount } = useApp()

  return (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-6 pt-2" aria-label="Main navigation">
      {navigation.map((group) => (
        <div key={group.title}>
          <p className="px-3 pb-1.5 text-[10.5px] font-bold uppercase tracking-[0.09em] text-ink-faint">
            {group.title}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon
              const badge = item.badge === 'unread' ? unreadCount : item.badge
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/app'}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'group relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors duration-200',
                        isActive
                          ? 'bg-white text-ink shadow-[0_1px_2px_rgba(16,16,40,0.05)]'
                          : 'text-ink-muted hover:bg-white/70 hover:text-ink',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive ? (
                          <motion.span
                            layoutId="nav-active"
                            className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-600"
                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                          />
                        ) : null}
                        <Icon
                          className={cn(
                            'h-[17px] w-[17px] shrink-0 transition-colors',
                            isActive ? 'text-brand-600' : 'text-ink-soft group-hover:text-ink-muted',
                          )}
                        />
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {badge ? (
                          <span className="shrink-0 rounded-full bg-status-critical px-1.5 py-0.5 text-[10px] font-bold leading-none text-white num">
                            {badge}
                          </span>
                        ) : null}
                      </>
                    )}
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function SidebarFooter() {
  return (
    <div className="border-t border-line/70 p-3">
      <Link
        to="/app/copilot"
        className="group block overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-3.5 text-white transition-transform duration-300 hover:-translate-y-0.5"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" aria-hidden />
          <span className="text-[13px] font-semibold">Ask the Copilot</span>
        </div>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/75">
          “Will I have enough cash in September?”
        </p>
      </Link>
    </div>
  )
}

function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead } = useApp()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
        className="relative grid h-9 w-9 place-items-center rounded-xl text-ink-muted transition-colors hover:bg-black/[0.04] hover:text-ink"
      >
        <Bell className="h-[18px] w-[18px]" />
        {unreadCount > 0 ? (
          <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-status-critical px-1 text-[9.5px] font-bold leading-none text-white num">
            {unreadCount}
          </span>
        ) : null}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-11 z-50 flex max-h-[70vh] w-[min(92vw,380px)] flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/97 shadow-lift backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
              <p className="text-[13.5px] font-semibold text-ink">Notifications</p>
              <button
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-600 hover:text-brand-700"
              >
                <Check className="h-3 w-3" /> Mark all read
              </button>
            </div>
            <ul className="min-h-0 flex-1 overflow-y-auto">
              {notifications.slice(0, 7).map((n) => (
                <li key={n.id}>
                  <Link
                    to={n.href ?? '/app/notifications'}
                    onClick={() => {
                      markRead(n.id)
                      setOpen(false)
                    }}
                    className={cn(
                      'flex gap-3 border-b border-line-soft px-4 py-3 transition-colors last:border-0 hover:bg-brand-50/40',
                      !n.read && 'bg-brand-50/25',
                    )}
                  >
                    <span
                      className={cn('mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-brand-600')}
                      aria-hidden
                    />
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold leading-snug text-ink">{n.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-ink-muted">{n.body}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <SeverityBadge severity={n.severity as Severity} label={n.channel} />
                        <span className="text-[11px] text-ink-faint">{timeAgo(n.time)}</span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to="/app/notifications"
              onClick={() => setOpen(false)}
              className="border-t border-line px-4 py-2.5 text-center text-[12.5px] font-semibold text-brand-600 hover:bg-brand-50/50"
            >
              View all notifications
            </Link>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

function AccountMenu() {
  const { session, signOut } = useApp()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Account menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-2 transition-colors hover:bg-black/[0.04]"
      >
        <Avatar name={session.name} size="sm" />
        <span className="hidden min-w-0 text-left sm:block">
          <span className="block truncate text-[12.5px] font-semibold leading-tight text-ink">{session.name}</span>
          <span className="block truncate text-[11px] leading-tight text-ink-soft">{business.name}</span>
        </span>
        <ChevronDown className="hidden h-3.5 w-3.5 shrink-0 text-ink-soft sm:block" aria-hidden />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-white/80 bg-white/97 p-1.5 shadow-lift backdrop-blur-2xl"
          >
            <div className="flex items-center gap-3 rounded-xl px-2.5 py-2.5">
              <Avatar name={session.name} />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-ink">{session.name}</p>
                <p className="truncate text-[11.5px] text-ink-soft">{session.email}</p>
              </div>
            </div>
            <div className="my-1 h-px bg-line" />
            {[
              { label: 'Profile', to: '/app/profile', icon: UserCircle },
              { label: 'Settings', to: '/app/settings', icon: Settings },
              { label: 'Voice assistant', to: '/app/voice', icon: Mic },
            ].map((i) => (
              <Link
                key={i.to}
                to={i.to}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium text-ink-muted transition-colors hover:bg-black/[0.04] hover:text-ink"
              >
                <i.icon className="h-4 w-4 text-ink-soft" />
                {i.label}
              </Link>
            ))}
            <div className="my-1 h-px bg-line" />
            <button
              onClick={() => {
                signOut()
                navigate('/')
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium text-status-critical transition-colors hover:bg-[#FDECEC]"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export function AppShell() {
  const { setCommandOpen, online, setOnline } = useApp()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
    document.querySelector('main')?.scrollTo({ top: 0 })
  }, [location.pathname])

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-canvas">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[120] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>

      <aside
        aria-label="Sidebar"
        className="hidden w-[248px] shrink-0 flex-col border-r border-line/70 bg-[#F2F3FB] lg:flex"
      >
        <div className="flex h-16 items-center px-5">
          <Link to="/app" aria-label="FinPulse AI home">
            <Logo size={28} />
          </Link>
        </div>
        <SidebarNav />
        <SidebarFooter />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-[90] lg:hidden">
            <motion.div
              className="absolute inset-0 bg-[#0B0B14]/35 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 top-0 flex h-full w-[276px] flex-col bg-[#F2F3FB] shadow-lift"
            >
              <div className="flex h-16 items-center justify-between px-4">
                <Logo size={28} />
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                  className="grid h-8 w-8 place-items-center rounded-lg text-ink-soft hover:bg-black/5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <SidebarNav onNavigate={() => setMobileOpen(false)} />
              <SidebarFooter />
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-2 border-b border-line/70 bg-canvas/85 px-3 backdrop-blur-xl sm:px-5">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-ink-muted hover:bg-black/[0.04] lg:hidden"
          >
            <Menu className="h-[18px] w-[18px]" />
          </button>
          <Link to="/app" className="shrink-0 lg:hidden" aria-label="FinPulse AI home">
            <LogoMark size={28} />
          </Link>

          <button
            onClick={() => setCommandOpen(true)}
            className="group ml-1 hidden h-9 min-w-0 max-w-md flex-1 items-center gap-2.5 rounded-xl border border-line bg-white px-3 text-left transition-colors hover:border-brand-200 md:flex"
          >
            <Search className="h-4 w-4 shrink-0 text-ink-soft" aria-hidden />
            <span className="min-w-0 flex-1 truncate text-[13px] text-ink-faint">
              Search or ask anything…
            </span>
            <kbd className="shrink-0 rounded-md border border-line bg-canvas px-1.5 py-0.5 text-[10.5px] font-semibold text-ink-soft">
              ⌘K
            </kbd>
          </button>

          {/* Pushes the action cluster to the right edge on every breakpoint —
              without it the controls bunch up against the search field and
              leave the rest of the bar empty on wide screens. */}
          <div className="flex-1" />

          <div className="flex shrink-0 items-center gap-1">
            <button
              onClick={() => setCommandOpen(true)}
              aria-label="Search"
              className="grid h-9 w-9 place-items-center rounded-xl text-ink-muted hover:bg-black/[0.04] md:hidden"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <button
              onClick={() => setOnline(!online)}
              aria-label={online ? 'Connection: online. Simulate going offline' : 'Connection: offline. Simulate reconnecting'}
              title={online ? 'Online — all data synced' : 'Offline — changes queue locally'}
              className={cn(
                'hidden h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11.5px] font-semibold transition-colors sm:flex',
                online ? 'bg-grow-50 text-[#0b6b2c]' : 'bg-[#FFF6E2] text-[#8A5A00]',
              )}
            >
              {online ? <Wifi className="h-3.5 w-3.5" /> : <CloudOff className="h-3.5 w-3.5" />}
              {online ? 'Online' : 'Offline'}
            </button>

            <Link
              to="/app/voice"
              aria-label="Voice assistant"
              className="grid h-9 w-9 place-items-center rounded-xl text-ink-muted transition-colors hover:bg-black/[0.04] hover:text-ink"
            >
              <Mic className="h-[18px] w-[18px]" />
            </Link>

            <NotificationBell />
            <div className="mx-1 hidden h-6 w-px bg-line sm:block" />
            <AccountMenu />
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="w-full px-4 py-6 sm:px-6 sm:py-8"
          >
            {/* The boundary lives here rather than above the shell so a lazy
                route swap only skeletons the content area — the sidebar and
                top bar stay put instead of flashing away. */}
            <Suspense fallback={<RouteFallback />}>
              <Outlet />
            </Suspense>
          </motion.div>
        </main>
      </div>

      <CommandPalette />
    </div>
  )
}
