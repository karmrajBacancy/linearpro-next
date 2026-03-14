'use client'
import { useEffect, type ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTimes } from '@fortawesome/free-solid-svg-icons'

interface SlidePanelProps {
  isOpen: boolean
  onClose: () => void
  children: ReactNode
  side?: 'right' | 'left'
}

export function SlidePanel({ isOpen, onClose, children, side = 'right' }: SlidePanelProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100]">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`absolute top-0 ${side === 'right' ? 'right-0' : 'left-0'} h-full w-full max-w-2xl bg-bg-card border-l border-border-default shadow-2xl overflow-y-auto animate-[slideInRight_0.3s_ease-out]`}>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-lg bg-bg-surface text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors"
        >
          <FontAwesomeIcon icon={faTimes} />
        </button>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  )
}
