'use client'
import { useState, useEffect } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

type ToastType = 'error' | 'success' | 'info'
interface ToastItem { id: number; message: string; type: ToastType }

// Module-level emitter so any code can fire a toast without context plumbing
let emit: ((t: Omit<ToastItem, 'id'>) => void) | null = null
let seq = 0

export function toast(message: string, type: ToastType = 'info') {
  emit?.({ message, type })
}

const STYLE: Record<ToastType, { icon: React.ElementType; accent: string }> = {
  error:   { icon: AlertCircle,  accent: 'var(--cat-games)' },
  success: { icon: CheckCircle2, accent: 'var(--cat-music)' },
  info:    { icon: Info,         accent: 'var(--cat-movies)' },
}

export default function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([])

  useEffect(() => {
    emit = t => {
      const id = ++seq
      setItems(prev => [...prev.slice(-2), { ...t, id }])
      setTimeout(() => setItems(prev => prev.filter(i => i.id !== id)), 4000)
    }
    return () => { emit = null }
  }, [])

  if (items.length === 0) return null

  return (
    <div
      className="flex flex-col items-center gap-2 px-4"
      style={{ position: 'fixed', bottom: 'calc(4.5rem + env(safe-area-inset-bottom))', left: 0, right: 0, zIndex: 90, pointerEvents: 'none' }}
    >
      {items.map(t => {
        const s = STYLE[t.type]
        return (
          <div key={t.id}
            className="frost-strong animate-pop-in flex items-center gap-2.5 pl-3.5 pr-2 py-2.5 rounded-2xl shadow-card  max-w-sm w-full sm:w-auto"
            style={{ pointerEvents: 'auto' }}>
            <s.icon className="w-4 h-4 flex-shrink-0" style={{ color: s.accent }} />
            <p className="text-sm text-ink flex-1">{t.message}</p>
            <button onClick={() => setItems(prev => prev.filter(i => i.id !== t.id))}
              className="p-1 rounded-lg text-ink-3 hover:text-ink transition-colors" aria-label="Dismiss">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
