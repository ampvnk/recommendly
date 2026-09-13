import { Film, Gamepad2, MapPin, Heart, Bell, Link as LinkIcon } from 'lucide-react'

// Static hero visual: the product itself — an inbox filling up with recs.
// Pure CSS animations, no client JS.

const SHELF = [
  {
    Icon: Film, accent: '#3B82F6', tag: 'Movies',
    title: 'Dune: Part Two', meta: '2024 · Sci-Fi',
    from: 'Táňa', note: 'You’ll forgive the sand. Trust me.', hearts: 5,
  },
  {
    Icon: Gamepad2, accent: '#EF4444', tag: 'Games',
    title: 'Baldur’s Gate 3', meta: '2023 · RPG',
    from: 'Mika', note: 'Cancel your weekend plans.', hearts: 5,
  },
  {
    Icon: MapPin, accent: '#EC4899', tag: 'Places',
    title: 'Urban House', meta: 'Café · Bratislava',
    from: 'Peter', note: 'Sit by the window. Thank me later.', hearts: 5,
  },
]

export default function HeroShelf() {
  return (
    <div className="relative">
      {/* Glow behind the panel */}
      <div aria-hidden className="absolute -inset-6 rounded-[2.5rem] opacity-25 blur-3xl pointer-events-none bg-brand" />

      {/* Floating notification */}
      <div className="animate-fade-in-up absolute -top-4 right-4 sm:right-8 z-10 frost-strong flex items-center gap-2 pl-2.5 pr-3.5 py-2 rounded-full shadow-card "
        style={{ animationDelay: '0.9s' }}>
        <span className="w-6 h-6 rounded-full flex items-center justify-center bg-brand">
          <Bell className="w-3 h-3 text-ink" />
        </span>
        <p className="text-xs text-ink"><span className="font-bold text-ink">Peter</span> sent you a rec</p>
      </div>

      <div className="animate-fade-in-up relative frost-strong rounded-3xl p-4 sm:p-5 shadow-card "
        style={{ animationDelay: '0.45s' }}>

        {/* Inbox header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-5 h-5 rounded-md flex items-center justify-center text-white text-[10px] font-black flex-shrink-0 bg-brand">R</span>
            <p className="text-xs font-bold text-ink truncate">Your inbox</p>
            <span className="text-[10px] font-bold text-blue-700 bg-blue-500/10 border border-blue-500/25 px-1.5 py-0.5 rounded-full flex-shrink-0">3 new</span>
          </div>
          <div className="frost flex items-center gap-1.5 px-2.5 py-1.5 rounded-full flex-shrink-0">
            <LinkIcon className="w-3 h-3 text-blue-700" />
            <p className="text-[11px] font-semibold text-ink-2">rcmndly.com/u/<span className="text-ink">you</span></p>
          </div>
        </div>

        {/* Recommendation cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SHELF.map((r, i) => (
            <div key={r.title}
              className={`animate-fade-in-up rounded-2xl border border-line bg-sunken p-3 flex flex-col gap-2.5 ${i === 2 ? 'hidden sm:flex' : ''}`}
              style={{ animationDelay: `${0.6 + i * 0.15}s` }}>
              <div className="flex items-start gap-3">
                <div className="w-11 h-16 rounded-lg flex items-center justify-center flex-shrink-0 border"
                  style={{ background: `linear-gradient(150deg, color-mix(in srgb, ${r.accent} 19%, transparent), color-mix(in srgb, ${r.accent} 5%, transparent))`, borderColor: `color-mix(in srgb, ${r.accent} 19%, transparent)` }}>
                  <r.Icon className="w-4 h-4" style={{ color: r.accent }} />
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: r.accent }}>{r.tag}</span>
                  <p className="text-sm font-bold text-ink leading-tight line-clamp-1">{r.title}</p>
                  <p className="text-[10px] text-ink-3 mt-0.5">{r.meta}</p>
                  <div className="flex gap-px mt-1.5">
                    {[1, 2, 3, 4, 5].map(h => (
                      <Heart key={h} className="w-2.5 h-2.5"
                        style={h <= r.hearts ? { color: '#fb7185', fill: '#fb7185' } : { color: 'rgba(255,255,255,0.15)' }} />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-ink-2 leading-snug border-t border-line pt-2">
                <span className="font-semibold text-ink-2">{r.from}:</span>{' '}
                <span className="italic">&ldquo;{r.note}&rdquo;</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
