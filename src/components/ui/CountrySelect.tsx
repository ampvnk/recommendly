'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'
import { COUNTRIES, getCountry } from '@/lib/countries'
import { cn } from '@/lib/utils'

/**
 * Country picker over the full ISO 3166-1 list.
 *
 * A native <select> can't hold a search field, and 267 options is far too many
 * to scroll through — so this is a combobox: button + filtered listbox.
 * Matching is on name prefix first, then substring, so typing "ge" puts
 * Georgia and Germany above Niger.
 */
export default function CountrySelect({
  value,
  onChange,
  id,
  disabled = false,
}: {
  value: string
  onChange: (code: string) => void
  id?: string
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const boxRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const selected = getCountry(value)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return COUNTRIES
    const starts: typeof COUNTRIES = []
    const contains: typeof COUNTRIES = []
    for (const c of COUNTRIES) {
      const name = c.name.toLowerCase()
      if (name.startsWith(q) || c.code.toLowerCase() === q) starts.push(c)
      else if (name.includes(q)) contains.push(c)
    }
    return [...starts, ...contains]
  }, [query])

  useEffect(() => {
    if (!open) return
    searchRef.current?.focus()
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  // Keep the highlighted row in view while arrowing through the list
  useEffect(() => {
    if (!open) return
    listRef.current?.querySelector<HTMLElement>('[data-active="true"]')
      ?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  function pick(code: string) {
    onChange(code)
    setOpen(false)
    setQuery('')
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') { setOpen(false); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => Math.min(i + 1, results.length - 1)); return }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => Math.max(i - 1, 0)); return }
    if (e.key === 'Enter') {
      e.preventDefault()
      const hit = results[active]
      if (hit) pick(hit.code)
    }
  }

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        id={id}
        disabled={disabled}
        onClick={() => setOpen(o => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          'w-full h-11 pl-4 pr-9 rounded-xl bg-white/5 border border-white/10 text-slate-100 text-left',
          'focus:outline-none focus:border-blue-500/50 transition-all',
          disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:border-white/20',
          open && 'border-blue-500/50'
        )}
      >
        <span className="block truncate">{selected.name}</span>
        <ChevronDown className={cn(
          'absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none transition-transform',
          open && 'rotate-180'
        )} />
      </button>

      {/* The panel is opaque on purpose: a translucent one lets the form text
          behind it bleed through and the list becomes unreadable. */}
      {open && (
        <div className="absolute z-50 left-0 right-0 top-full mt-2 rounded-2xl border border-white/15 bg-[#0e1433] shadow-2xl shadow-black/70 overflow-hidden">
          <div className="relative border-b border-white/8">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
            <input
              ref={searchRef}
              value={query}
              onChange={e => { setQuery(e.target.value); setActive(0) }}
              onKeyDown={onKeyDown}
              placeholder="Search country…"
              aria-label="Search country"
              className="w-full h-11 pl-10 pr-4 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
            />
          </div>

          <div ref={listRef} role="listbox" className="max-h-60 overflow-y-auto p-1.5">
            {results.length === 0 ? (
              <p className="px-3 py-4 text-sm text-slate-500 text-center">No country matches &ldquo;{query}&rdquo;.</p>
            ) : results.map((c, i) => {
              const isSelected = c.code === value
              return (
                <button
                  key={c.code}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  data-active={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => pick(c.code)}
                  className={cn(
                    'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors',
                    i === active ? 'bg-white/10 text-white' : 'text-slate-300',
                    isSelected && 'font-bold text-white'
                  )}
                >
                  <span className="flex-1 truncate">{c.name}</span>
                  <span className="text-[11px] text-slate-500 font-mono flex-shrink-0">{c.code}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
