'use client'
import { useState, useEffect } from 'react'
import { Wrench, Loader2, CircleCheck, TriangleAlert } from 'lucide-react'
import { setMaintenance, ensureBypass } from './actions'
import { toast } from '@/components/ui/Toaster'
import { cn } from '@/lib/utils'

export default function AdminPanel({ initialEnabled, initialMessage }: {
  initialEnabled: boolean
  initialMessage: string
}) {
  const [enabled, setEnabled] = useState(initialEnabled)
  const [message, setMessage] = useState(initialMessage)
  const [saving, setSaving] = useState(false)

  // Freshly signed-in admin during maintenance has no bypass cookie yet —
  // grab one automatically so the rest of the site works for them.
  useEffect(() => {
    if (initialEnabled) ensureBypass().catch(() => {})
  }, [initialEnabled])

  async function apply(nextEnabled: boolean) {
    setSaving(true)
    const res = await setMaintenance(nextEnabled, message)
    setSaving(false)
    if (res.error) {
      toast(res.error, 'error')
      return
    }
    setEnabled(nextEnabled)
    toast(nextEnabled ? 'Maintenance mode is ON — visitors now see the curtain.' : 'Site is live again.', 'success')
  }

  return (
    <div className="frost-strong rounded-3xl overflow-hidden shadow-xl shadow-black/30">
      {/* Header + status */}
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center border"
            style={{ background: 'rgba(96,165,250,0.08)', borderColor: 'rgba(96,165,250,0.3)' }}>
            <Wrench className="w-4 h-4 text-blue-400" />
          </div>
          <h2 className="text-sm font-bold text-white">Maintenance mode</h2>
        </div>
        <span className={cn(
          'flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border',
          enabled
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            : 'bg-green-500/10 border-green-500/30 text-green-400'
        )}>
          {enabled ? <><TriangleAlert className="w-3 h-3" /> Maintenance</> : <><CircleCheck className="w-3 h-3" /> Live</>}
        </span>
      </div>

      <div className="p-5 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="mnt-msg" className="text-sm font-medium text-slate-300">Message for visitors (optional)</label>
          <textarea
            id="mnt-msg" rows={2} maxLength={200}
            value={message} onChange={e => setMessage(e.target.value)}
            placeholder="e.g. Upgrading the database — back within the hour."
            className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500/40 transition-all resize-none"
          />
        </div>

        <button
          onClick={() => apply(!enabled)}
          disabled={saving}
          className={cn(
            'w-full py-3 rounded-2xl font-bold text-white transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 flex items-center justify-center gap-2',
            enabled
              ? 'bg-gradient-to-r from-green-600 to-emerald-600 shadow-[0_12px_32px_rgba(34,197,94,0.3)]'
              : 'bg-gradient-to-r from-amber-600 to-orange-600 shadow-[0_12px_32px_rgba(245,158,11,0.3)]'
          )}
        >
          {saving
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : enabled ? 'Disable — go live' : 'Enable maintenance'}
        </button>

        <ul className="text-[11px] text-slate-500 leading-relaxed list-disc pl-4 flex flex-col gap-1">
          <li>Takes effect within ~10 seconds (middleware cache).</li>
          <li>You keep full access via a bypass cookie in this browser — open an incognito window to see what visitors see.</li>
          <li><span className="text-slate-400">/admin</span> and <span className="text-slate-400">/auth</span> stay reachable; every other page and API returns 503.</li>
        </ul>
      </div>
    </div>
  )
}
