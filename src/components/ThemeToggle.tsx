'use client'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Sun, Moon, Monitor } from 'lucide-react'
import { cn } from '@/lib/utils'

export type Theme = 'light' | 'dark' | 'system'
const KEY = 'rcmndly-theme'

/** Resolve and stamp the choice onto <html>. Shared with the inline boot script. */
export function applyTheme(t: Theme) {
  const dark = t === 'dark'
    || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
}

// localStorage is state that lives outside React, so it is read through
// useSyncExternalStore rather than mirrored into an effect. That keeps the
// server render ('system') and the first client render consistent without a
// cascading setState.
const listeners = new Set<() => void>()
function subscribe(fn: () => void) {
  listeners.add(fn)
  window.addEventListener('storage', fn)
  return () => { listeners.delete(fn); window.removeEventListener('storage', fn) }
}
function getSnapshot(): Theme {
  try { return (localStorage.getItem(KEY) as Theme | null) ?? 'system' } catch { return 'system' }
}
const getServerSnapshot = (): Theme => 'system'

const OPTIONS: { key: Theme; Icon: React.ElementType; label: string }[] = [
  { key: 'light', Icon: Sun, label: 'Light' },
  { key: 'system', Icon: Monitor, label: 'System' },
  { key: 'dark', Icon: Moon, label: 'Dark' },
]

/**
 * Three states, not two. System is the default because it is what people
 * expect and the only setting that follows a phone's night schedule.
 *
 * `compact` is the phone: one icon showing the current choice, and the three
 * options spill out of it on tap. The row of three does not fit in a 375px bar
 * beside a labelled Dashboard, and hiding the switch inside the hamburger put
 * it two taps away.
 */
export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  const pick = useCallback((t: Theme) => {
    try { localStorage.setItem(KEY, t) } catch { /* private mode */ }
    applyTheme(t)
    listeners.forEach(fn => fn())
  }, [])

  // Keep following the OS for as long as the choice is "system"
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => { if (getSnapshot() === 'system') applyTheme('system') }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Close the spilled panel on an outside tap or Escape
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (compact) {
    const Current = (OPTIONS.find(o => o.key === theme) ?? OPTIONS[1]).Icon
    return (
      <div className="relative flex-shrink-0" ref={boxRef}>
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          aria-label="Theme"
          aria-expanded={open}
          suppressHydrationWarning
          className={cn(
            'w-9 h-9 rounded-full flex items-center justify-center border transition-colors',
            open ? 'bg-sunken border-line-firm text-ink' : 'bg-surface border-line text-ink-2'
          )}
        >
          <Current className="w-4 h-4" suppressHydrationWarning />
        </button>

        {open && (
          <div
            role="group"
            aria-label="Theme"
            className="animate-theme-drip absolute right-0 top-full mt-2 z-50 inline-flex items-center gap-0.5
              rounded-full p-0.5 bg-surface border border-line-firm shadow-lift"
          >
            {OPTIONS.map(({ key, Icon, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => { pick(key); setOpen(false) }}
                aria-label={`${label} theme`}
                aria-pressed={theme === key}
                suppressHydrationWarning
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center transition-colors',
                  theme === key ? 'bg-sunken text-ink' : 'text-ink-3'
                )}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      // The server cannot know the stored choice, so the active pill differs
      // on the first client paint by design.
      suppressHydrationWarning
      className="inline-flex items-center gap-0.5 rounded-full p-0.5 bg-sunken border border-line flex-shrink-0"
    >
      {OPTIONS.map(({ key, Icon, label }) => (
        <button
          key={key}
          type="button"
          onClick={() => pick(key)}
          title={label}
          aria-label={`${label} theme`}
          aria-pressed={theme === key}
          suppressHydrationWarning
          className={cn(
            'w-7 h-7 rounded-full flex items-center justify-center transition-all',
            theme === key ? 'bg-surface text-ink shadow-card' : 'text-ink-3 hover:text-ink'
          )}
        >
          <Icon className="w-3.5 h-3.5" />
        </button>
      ))}
    </div>
  )
}
