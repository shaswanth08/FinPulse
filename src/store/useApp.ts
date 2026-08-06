import { createContext, useContext } from 'react'
import type { Notification } from '../data/types'

export type Session = {
  authenticated: boolean
  onboarded: boolean
  name: string
  email: string
  businessName: string
  language: 'English' | 'தமிழ்' | 'हिन्दी'
}

export type AppState = {
  session: Session
  signIn: (partial?: Partial<Session>) => void
  signOut: () => void
  completeOnboarding: (partial?: Partial<Session>) => void
  updateSession: (partial: Partial<Session>) => void

  notifications: Notification[]
  unreadCount: number
  markRead: (id: string) => void
  markAllRead: () => void

  commandOpen: boolean
  setCommandOpen: (open: boolean) => void

  online: boolean
  setOnline: (online: boolean) => void
}

export const AppContext = createContext<AppState | null>(null)

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside <AppProvider>')
  return context
}
