'use client'
import { useCallback, useEffect, useSyncExternalStore } from 'react'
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

/**
 * Three states, not two. System is the default because it is what people
 * expect and the only setting that follows a phone's night schedule.
 */
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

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

  const OPTIONS: { key: Theme; Icon: React.ElementType; label: string }[] = [
    { key: 'light', Icon: Sun, label: 'Light' },
    { key: 'system', Icon: Monitor, label: 'System' },
    { key: 'dark', Icon: Moon, label: 'Dark' },
  ]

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
