import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { business } from '../data/business'
import { notifications as seedNotifications } from '../data/system'
import type { Notification } from '../data/types'
import { AppContext, type AppState, type Session } from './useApp'

const STORAGE_KEY = 'finpulse.session.v1'

const DEFAULT_SESSION: Session = {
  authenticated: false,
  onboarded: false,
  name: business.owner,
  email: business.ownerEmail,
  businessName: business.name,
  language: 'English',
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? { ...DEFAULT_SESSION, ...(JSON.parse(raw) as Partial<Session>) } : DEFAULT_SESSION
    } catch {
      return DEFAULT_SESSION
    }
  })
  const [notifications, setNotifications] = useState<Notification[]>(seedNotifications)
  const [commandOpen, setCommandOpen] = useState(false)
  const [online, setOnline] = useState(true)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    } catch {
      /* storage unavailable — the session simply won't persist */
    }
  }, [session])

  const signIn = useCallback((partial?: Partial<Session>) => {
    setSession((s) => ({ ...s, ...partial, authenticated: true }))
  }, [])

  const signOut = useCallback(() => {
    setSession({ ...DEFAULT_SESSION })
  }, [])

  const completeOnboarding = useCallback((partial?: Partial<Session>) => {
    setSession((s) => ({ ...s, ...partial, authenticated: true, onboarded: true }))
  }, [])

  const updateSession = useCallback((partial: Partial<Session>) => {
    setSession((s) => ({ ...s, ...partial }))
  }, [])

  const markRead = useCallback((id: string) => {
    setNotifications((n) => n.map((x) => (x.id === id ? { ...x, read: true } : x)))
  }, [])

  const markAllRead = useCallback(() => {
    setNotifications((n) => n.map((x) => ({ ...x, read: true })))
  }, [])

  /* Cmd/Ctrl-K opens the command palette from anywhere in the app. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const value = useMemo<AppState>(
    () => ({
      session,
      signIn,
      signOut,
      completeOnboarding,
      updateSession,
      notifications,
      unreadCount: notifications.filter((n) => !n.read).length,
      markRead,
      markAllRead,
      commandOpen,
      setCommandOpen,
      online,
      setOnline,
    }),
    [session, signIn, signOut, completeOnboarding, updateSession, notifications, markRead, markAllRead, commandOpen, online],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

