import { createContext, useContext } from 'react'

export type ToastTone = 'info' | 'success' | 'warning'

export type Toast = {
  id: number
  title: string
  body?: string
  tone: ToastTone
}

export const ToastContext = createContext<{ push: (toast: Omit<Toast, 'id'>) => void }>({
  push: () => {},
})

export const useToast = () => useContext(ToastContext)
