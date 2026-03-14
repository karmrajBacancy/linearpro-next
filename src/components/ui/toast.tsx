'use client'
import { createContext, useContext, useCallback, useState, type ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheckCircle, faExclamationCircle, faInfoCircle } from '@fortawesome/free-solid-svg-icons'

interface Toast {
  id: number
  message: string
  type: 'success' | 'error' | 'info'
}

interface ToastContextType {
  toast: (message: string, type?: 'success' | 'error' | 'info') => void
}

const ToastContext = createContext<ToastContextType>({ toast: () => {} })

export function useToast() {
  return useContext(ToastContext)
}

let toastId = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = ++toastId
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3500)
  }, [])

  const icons = { success: faCheckCircle, error: faExclamationCircle, info: faInfoCircle }

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium shadow-lg animate-[fadeIn_0.3s_ease-out] ${
              t.type === 'success' ? 'bg-status-green/15 text-status-green border border-status-green/20' :
              t.type === 'error' ? 'bg-status-red/15 text-status-red border border-status-red/20' :
              'bg-primary/15 text-primary-light border border-primary/20'
            }`}
          >
            <FontAwesomeIcon icon={icons[t.type]} className="text-xs" />
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
