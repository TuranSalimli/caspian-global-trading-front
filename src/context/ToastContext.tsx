import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import ToastMessage from '../components/Toast/toast.component'

export type ToastType = 'success' | 'error'

interface ToastState {
  id: number
  message: string
  type: ToastType
  isActive: boolean
}

interface ToastContextType {
  showToast: (message: string, type: ToastType) => void
}

const ToastContext = createContext<ToastContextType | null>(null)
const DURATION = 4500

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toast, setToast] = useState<ToastState>({ id: 0, message: '', type: 'success', isActive: false })
  const timer = useRef<number>(0)

  const hide = useCallback(() => {
    window.clearTimeout(timer.current)
    setToast((prev) => ({ ...prev, isActive: false }))
  }, [])

  const showToast = useCallback((message: string, type: ToastType) => {
    window.clearTimeout(timer.current)
    setToast((prev) => ({ id: prev.id + 1, message, type, isActive: true }))
    timer.current = window.setTimeout(hide, DURATION)
  }, [hide])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastMessage key={toast.id} message={toast.message} type={toast.type} isActive={toast.isActive} onClose={hide} />
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside ToastProvider')
  return context
}
