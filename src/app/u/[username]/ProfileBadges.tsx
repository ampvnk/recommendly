'use client'
import { useState } from 'react'
import { BADGES } from '@/lib/badges'
import { cn } from '@/lib/utils'

// Tap a badge to see what it was earned for — tooltips don't exist on phones.
export default function ProfileBadges({ earnedIds }: { earnedIds: string[] }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const earned = BADGES.filter(b => earnedIds.includes(b.id))
  const open = earned.find(b => b.id === openId)

  if (earned.length === 0) return null

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {earned.map(b => {
          const active = openId === b.id
          return (
            <button
              key={b.id}
              onClick={() => setOpenId(active ? null : b.id)}
              aria-label={b.name}
              className={cn(
                'w-10 h-10 rounded-2xl flex items-center justify-center border transition-all hover:scale-110',
                active && 'scale-110'
              )}
              style={{
                background: `color-mix(in srgb, ${b.accent} 8%, transparent)`,
                borderColor: active ? b.accent : `color-mix(in srgb, ${b.accent} 21%, transparent)`,
                boxShadow: active ? `0 0 18px color-mix(in srgb, ${b.accent} 25%, transparent)` : `0 0 14px color-mix(in srgb, ${b.accent} 13%, transparent)`,
              }}
            >
              <b.Icon className="w-4 h-4" style={{ color: b.accent }} />
            </button>
          )
        })}
      </div>

      {open && (
        <div key={open.id} className="mt-3 frost rounded-xl px-3.5 py-2.5 flex items-center gap-3 animate-pop-in">
          <span className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 border"
            style={{ background: `color-mix(in srgb, ${open.accent} 8%, transparent)`, borderColor: `color-mix(in srgb, ${open.accent} 21%, transparent)` }}>
            <open.Icon className="w-4 h-4" style={{ color: open.accent }} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink">{open.name}</p>
            <p className="text-xs text-ink-2">{open.desc}</p>
          </div>
        </div>
      )}
    </div>
  )
}
