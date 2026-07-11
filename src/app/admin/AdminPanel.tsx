'use client'
import { useState, useEffect } from 'react'
import { Wrench, Loader2, CircleCheck, TriangleAlert, Rocket } from 'lucide-react'
import { setMaintenance, ensureBypass, type CurtainMode } from './actions'
import { toast } from '@/components/ui/Toaster'
import { cn } from '@/lib/utils'

const MODES: { key: CurtainMode; label: string; desc: string; Icon: React.ElementType; accent: string }[] = [
  { key: 'coming_soon', label: 'Coming soon', desc: 'Pre-launch curtain — logo, “coming soon 2026”. For before the official start.', Icon: Rocket, accent: '#a78bfa' },
  { key: 'maintenance', label: 'Maintenance', desc: '“We’ll be back soon, your recommendations are safe.” For temporary outages.', Icon: Wrench, accent: '#f59e0b' },
]

export default function AdminPanel({ initialEnabled, initialMode, initialMessage }: {
  initialEnabled: boolean
  initialMode: CurtainMode
  initialMessage: string
}) {
  const [enabled, setEnabled] = useState(initialEnabled)
  const [mode, setMode] = useState<CurtainMode>(initialMode)
  const [appliedMode, setAppliedMode] = useState<CurtainMode>(initialMode)
  const [message, setMessage] = useState(initialMessage)
  const [saving, setSaving] = useState(false)

  // Freshly signed-in admin during a curtain has no bypass cookie yet —
  // grab one automatically so the rest of the site works for them.
  useEffect(() => {
    if (initialEnabled) ensureBypass().catch(() => {})
  }, [initialEnabled])

  const modeChanged = enabled && mode !== appliedMode

  async function apply(nextEnabled: boolean) {
    setSaving(true)
    const res = await setMaintenance(nextEnabled, message, mode)
    setSaving(false)
    if (res.error) {
      toast(res.error, 'error')
      return
    }
    setEnabled(nextEnabled)
    setAppliedMode(mode)
    toast(
      !nextEnabled
        ? 'Site is live again.'
        : mode === 'coming_soon'
          ? 'Coming soon is ON — visitors see the teaser page.'
          : 'Maintenance mode is ON — visitors now see the curtain.',
      'success'
    )
  }

  const active = MODES.find(m => m.key === (enabled ? appliedMode : mode))!

  return (
    <div className="frost-strong rounded-3xl overflow-hidden shadow-xl shadow-black/30">
      {/* Header + status */}
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center border"
            style={{ background: 'rgba(96,165,250,0.08)', borderColor: 'rgba(96,165,250,0.3)' }}>
            <active.Icon className="w-4 h-4 text-blue-400" />
          </div>
          <h2 className="text-sm font-bold text-white">Site status</h2>
        </div>
        <span className={cn(
          'flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border',
          !enabled
            ? 'bg-green-500/10 border-green-500/30 text-green-400'
            : appliedMode === 'coming_soon'
              ? 'bg-violet-500/10 border-violet-500/30 text-violet-400'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
        )}>
          {!enabled
            ? <><CircleCheck className="w-3 h-3" /> Live</>
            : appliedMode === 'coming_soon'
              ? <><Rocket className="w-3 h-3" /> Coming soon</>
              : <><TriangleAlert className="w-3 h-3" /> Maintenance</>}
        </span>
      </div>

      <div className="p-5 flex flex-col gap-4">
        {/* Curtain picker */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {MODES.map(m => {
            const selected = mode === m.key
            return (
              <button key={m.key} type="button" onClick={() => setMode(m.key)}
                className={cn(
                  'text-left p-3.5 rounded-2xl border transition-all',
                  selected ? '' : 'bg-white/[0.03] border-white/8 hover:bg-white/[0.06]'
                )}
                style={selected ? { background: `${m.accent}14`, borderColor: `${m.accent}50` } : undefined}>
                <span className="flex items-center gap-2 mb-1">
                  <m.Icon className="w-4 h-4" style={{ color: selected ? m.accent : '#64748b' }} />
                  <span className="text-sm font-bold" style={{ color: selected ? m.accent : '#cbd5e1' }}>{m.label}</span>
                </span>
                <span className="text-[11px] text-slate-500 leading-snug">{m.desc}</span>
              </button>
            )
          })}
        </div>

        {mode === 'maintenance' && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="mnt-msg" className="text-sm font-medium text-slate-300">Message for visitors (optional)</label>
            <textarea
              id="mnt-msg" rows={2} maxLength={200}
              value={message} onChange={e => setMessage(e.target.value)}
              placeholder="e.g. Upgrading the database — back within the hour."
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500/40 transition-all resize-none"
            />
          </div>
        )}

        <button
          onClick={() => apply(modeChanged ? true : !enabled)}
          disabled={saving}
          className={cn(
            'w-full py-3 rounded-2xl font-bold text-white transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 flex items-center justify-center gap-2',
            enabled && !modeChanged
              ? 'bg-gradient-to-r from-green-600 to-emerald-600 shadow-[0_12px_32px_rgba(34,197,94,0.3)]'
              : mode === 'coming_soon'
                ? 'bg-gradient-to-r from-violet-600 to-purple-600 shadow-[0_12px_32px_rgba(167,139,250,0.3)]'
                : 'bg-gradient-to-r from-amber-600 to-orange-600 shadow-[0_12px_32px_rgba(245,158,11,0.3)]'
          )}
        >
          {saving
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : modeChanged
              ? `Switch to ${mode === 'coming_soon' ? 'coming soon' : 'maintenance'}`
              : enabled
                ? 'Disable — go live'
                : mode === 'coming_soon' ? 'Enable coming soon' : 'Enable maintenance'}
        </button>

        <ul className="text-[11px] text-slate-500 leading-relaxed list-disc pl-4 flex flex-col gap-1">
          <li>Takes effect within ~10 seconds (middleware cache).</li>
          <li>You keep full access via a bypass cookie in this browser — open an incognito window to see what visitors see.</li>
          <li><span className="text-slate-400">/admin</span> and <span className="text-slate-400">/auth</span> stay reachable; every other page and API is blocked for visitors.</li>
        </ul>
      </div>
    </div>
  )
}
