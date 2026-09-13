'use client'
import { Film, Tv, BookOpen, Music, Gamepad2, Podcast, MapPin } from 'lucide-react'

const EMOJI_ICON: Record<string, { Icon: React.ElementType; color: string }> = {
  '🎬': { Icon: Film, color: '#60a5fa' },
  '📺': { Icon: Tv, color: '#a78bfa' },
  '📚': { Icon: BookOpen, color: '#fb923c' },
  '🎵': { Icon: Music, color: '#4ade80' },
  '🎮': { Icon: Gamepad2, color: '#f87171' },
  '🎙': { Icon: Podcast, color: '#22d3ee' },
  '📍': { Icon: MapPin, color: '#f472b6' },
}

const ROW1 = [
  { emoji: '🎬', title: 'Oppenheimer',           sub: '2023 · Nolan',          stars: 5, from: 'Mark',   c: 'border-white/10 bg-white/4'   },
  { emoji: '📚', title: 'Atomic Habits',          sub: 'James Clear',           stars: 5, from: 'Lucy',   c: 'border-white/10 bg-white/4' },
  { emoji: '🎮', title: 'Baldur’s Gate 3',        sub: '2023 · RPG',            stars: 5, from: 'Dan',    c: 'border-white/10 bg-white/4' },
  { emoji: '🎵', title: 'Currents',               sub: 'Tame Impala',           stars: 4, from: 'Tom',    c: 'border-white/10 bg-white/4'  },
  { emoji: '📺', title: 'Shōgun',                 sub: '2024',                  stars: 5, from: 'Anna',   c: 'border-white/10 bg-white/4' },
  { emoji: '🎬', title: 'Past Lives',             sub: '2023 · Céline Song',    stars: 5, from: 'Sophie', c: 'border-white/10 bg-white/4'   },
  { emoji: '📚', title: 'The Midnight Library',   sub: 'Matt Haig',             stars: 4, from: 'Mia',    c: 'border-white/10 bg-white/4' },
  { emoji: '📍', title: 'Café Central',           sub: 'Café · Vienna',         stars: 5, from: 'Ela',    c: 'border-white/10 bg-white/4' },
  { emoji: '🎵', title: 'Random Access Memories', sub: 'Daft Punk',             stars: 5, from: 'Jake',   c: 'border-white/10 bg-white/4'  },
  { emoji: '📺', title: 'The Bear',               sub: '2022',                  stars: 5, from: 'Erik',   c: 'border-white/10 bg-white/4' },
  { emoji: '🎬', title: 'Dune: Part Two',         sub: '2024 · Villeneuve',     stars: 5, from: 'James',  c: 'border-white/10 bg-white/4'   },
  { emoji: '📺', title: 'Severance',              sub: '2022',                  stars: 5, from: 'Kim',    c: 'border-white/10 bg-white/4' },
  { emoji: '🎵', title: 'In Rainbows',            sub: 'Radiohead',             stars: 5, from: 'Chris',  c: 'border-white/10 bg-white/4'  },
  { emoji: '🎙', title: 'Huberman Lab',           sub: 'Health · Podcast',      stars: 4, from: 'Nina',   c: 'border-white/10 bg-white/4' },
  { emoji: '🎮', title: 'Zelda: Tears of the Kingdom', sub: '2023 · Switch',    stars: 5, from: 'Leo',    c: 'border-white/10 bg-white/4' },
  { emoji: '📚', title: 'Sapiens',                sub: 'Yuval Noah Harari',     stars: 5, from: 'David',  c: 'border-white/10 bg-white/4' },
]

type Rec = typeof ROW1[0]

function Pill({ r }: { r: Rec }) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border ${r.c} flex-shrink-0 backdrop-blur-sm select-none transition-all duration-300 hover:bg-white/8 hover:border-white/20 hover:-translate-y-0.5`}>
      {(() => { const c = EMOJI_ICON[r.emoji]; return c ? <c.Icon className="w-4 h-4 flex-shrink-0" style={{ color: c.color }} /> : null })()}
      <div className="flex flex-col gap-0.5">
        <p className="text-sm font-semibold text-white whitespace-nowrap leading-none">{r.title}</p>
        <p className="text-[11px] text-slate-500 whitespace-nowrap leading-none">{r.sub}</p>
      </div>
      <div className="flex gap-0.5 ml-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className={`text-[10px] ${i < r.stars ? 'text-rose-400' : 'text-slate-700'}`}>♥</span>
        ))}
      </div>
      <span className="text-[11px] text-slate-600 whitespace-nowrap">· {r.from}</span>
    </div>
  )
}

function Track({ items }: { items: Rec[] }) {
  const doubled = [...items, ...items]
  return (
    <div className="overflow-hidden w-full">
      <div className="flex gap-3 w-max animate-marquee">
        {doubled.map((r, i) => <Pill key={i} r={r} />)}
      </div>
    </div>
  )
}

export default function MarqueeRecs() {
  return (
    <div className="marquee-hover-pause w-full flex flex-col gap-3 py-2 pb-8 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
      <Track items={ROW1} />
    </div>
  )
}
