'use client'
import { useEffect, useState } from 'react'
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

/**
 * Three states, not two. System is the default because it is what people
 * expect and the only setting that follows a phone's night schedule.
 */
export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [theme, setTheme] = useState<Theme>('system')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const saved = (localStorage.getItem(KEY) as Theme | null) ?? 'system'
    setTheme(saved)
    setReady(true)
    // Follow the OS while the choice is "system"
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      if ((localStorage.getItem(KEY) as Theme | null ?? 'system') === 'system') applyTheme('system')
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  function pick(t: Theme) {
    setTheme(t)
    localStorage.setItem(KEY, t)
    applyTheme(t)
  }

  const OPTIONS: { key: Theme; Icon: React.ElementType; label: string }[] = [
    { key: 'light', Icon: Sun, label: 'Light' },
    { key: 'system', Icon: Monitor, label: 'System' },
    { key: 'dark', Icon: Moon, label: 'Dark' },
  ]

  // Render the frame immediately so the nav does not reflow once state loads
  return (
    <div className={cn(
      'inline-flex items-center gap-0.5 rounded-full p-0.5 bg-sunken border border-line',
      compact ? '' : 'flex-shrink-0'
    )}>
      {OPTIONS.map(({ key, Icon, label }) => (
        <button
          key={key}
          type="button"
          onClick={() => pick(key)}
          title={label}
          aria-label={`${label} theme`}
          aria-pressed={ready && theme === key}
          className={cn(
            'w-7 h-7 rounded-full flex items-center justify-center transition-all',
            ready && theme === key
              ? 'bg-surface text-ink shadow-card'
              : 'text-ink-3 hover:text-ink'
          )}
        >
          <Icon className="w-3.5 h-3.5" />
        </button>
      ))}
    </div>
  )
}
