'use client'
import { X, Sparkles } from 'lucide-react'
import { BADGES, BADGE_GROUP_LABELS, isEarned, type BadgeGroup, type BadgeStats } from '@/lib/badges'
import { cn } from '@/lib/utils'

function fmtDate(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))
}

export default function BadgesModal({ stats, earnedDates, highlight, onClose }: {
  stats: BadgeStats
  earnedDates: Record<string, string>
  highlight: string[]
  onClose: () => void
}) {
  const earnedCount = BADGES.filter(b => isEarned(b, stats)).length
  const groups = Object.keys(BADGE_GROUP_LABELS) as BadgeGroup[]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 " onClick={onClose}>
      <div className="frost-strong rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-card  animate-pop-in" onClick={e => e.stopPropagation()}>

        {/* Fixed header — stays put while the badge grid scrolls */}
        <div className="shrink-0 px-5 sm:px-6 pt-5 sm:pt-6 pb-3 border-b border-line">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-lg font-bold text-ink">Badges</h2>
            <button onClick={onClose} className="p-1.5 rounded-lg text-ink-3 hover:text-ink hover:bg-sunken transition-colors" aria-label="Close">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-ink-3">{earnedCount} of {BADGES.length} earned</p>
        </div>

        <div className="overflow-y-auto modal-scroll px-5 sm:px-6 pt-4 pb-5 sm:pb-6">
        {highlight.length > 0 && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 mb-4 rounded-xl bg-amber-500/10 border border-amber-500/25">
            <Sparkles className="w-4 h-4 text-amber-700 flex-shrink-0" />
            <p className="text-sm text-amber-200 font-semibold">
              New badge{highlight.length > 1 ? 's' : ''} unlocked, nice going!
            </p>
          </div>
        )}

        <div className="flex flex-col gap-5">
          {groups.map(group => {
            const groupBadges = BADGES.filter(b => b.group === group)
            const groupEarned = groupBadges.filter(b => isEarned(b, stats)).length
            return (
              <div key={group}>
                <div className="flex items-baseline justify-between mb-2 px-0.5">
                  <h3 className="text-[11px] font-bold uppercase tracking-widest text-ink-3">
                    {BADGE_GROUP_LABELS[group]}
                  </h3>
                  <span className="text-[10px] text-ink-3 font-semibold">{groupEarned}/{groupBadges.length}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {groupBadges.map(badge => {
                    const { current, target } = badge.progress(stats)
                    const earned = current >= target
                    const isNew = highlight.includes(badge.id)
                    const date = earnedDates[badge.id]
                    return (
                      <div key={badge.id}
                        className={cn(
                          'relative flex flex-col items-center text-center gap-2 p-3.5 rounded-2xl border transition-all',
                          earned ? 'bg-sunken border-line' : 'bg-paper border-line',
                          isNew && 'ring-2 ring-amber-400/60 animate-pop-in'
                        )}>
                        {isNew && (
                          <span className="absolute -top-1.5 -right-1.5 text-[9px] font-black uppercase tracking-wide text-black bg-amber-400 px-1.5 py-0.5 rounded-full shadow">
                            New
                          </span>
                        )}
                        <div className="w-11 h-11 rounded-2xl flex items-center justify-center border"
                          style={earned
                            ? { background: `color-mix(in srgb, ${badge.accent} 11%, transparent)`, borderColor: `color-mix(in srgb, ${badge.accent} 27%, transparent)`, boxShadow: `0 0 18px color-mix(in srgb, ${badge.accent} 19%, transparent)` }
                            : { background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)' }}>
                          <badge.Icon className="w-5 h-5" style={{ color: earned ? badge.accent : '#475569' }} />
                        </div>
                        <div className="min-w-0">
                          <p className={cn('text-xs font-bold leading-tight', earned ? 'text-ink' : 'text-ink-3')}>{badge.name}</p>
                          <p className="text-[10px] text-ink-3 leading-snug mt-0.5">{badge.desc}</p>
                        </div>
                        {earned ? (
                          <p className="text-[9px] text-ink-3 mt-auto">{date ? fmtDate(date) : 'Earned'}</p>
                        ) : (
                          <div className="w-full mt-auto">
                            <div className="h-1 rounded-full bg-sunken overflow-hidden">
                              <div className="h-full rounded-full transition-all"
                                style={{ width: `${Math.round((current / target) * 100)}%`, background: badge.accent, opacity: 0.7 }} />
                            </div>
                            <p className="text-[9px] text-ink-3 mt-1">{current}/{target}</p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
        </div>
      </div>
    </div>
  )
}
