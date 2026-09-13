import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Wrench, Film, Tv, BookOpen, Music, Gamepad2, MapPin, Heart } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Down for maintenance',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

// Category icons circling the wrench — the product, patiently waiting
const ORBIT = [
  { Icon: Film,     accent: '#3B82F6', angle: 0 },
  { Icon: Tv,       accent: '#A78BFA', angle: 60 },
  { Icon: BookOpen, accent: '#F97316', angle: 120 },
  { Icon: Music,    accent: '#22C55E', angle: 180 },
  { Icon: Gamepad2, accent: '#EF4444', angle: 240 },
  { Icon: MapPin,   accent: '#EC4899', angle: 300 },
]

export default async function MaintenancePage() {
  // If maintenance is off, this page has no business being seen
  let message: string | null = null
  try {
    const supabase = await createClient()
    const { data } = await supabase.from('app_settings').select('value').eq('key', 'maintenance').maybeSingle()
    const value = data?.value as { enabled?: boolean; message?: string | null } | undefined
    if (!value?.enabled) redirect('/')
    message = value.message ?? null
  } catch {
    // Can't read the flag (DB down — likely why we're here); just show the page
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-16 text-center overflow-hidden">
      {/* Blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full blur-[150px]"
          style={{ background: 'rgba(37,99,235,0.22)' }} />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[140px]"
          style={{ background: 'rgba(124,58,237,0.15)' }} />
      </div>

      <div className="relative z-10 max-w-md flex flex-col items-center">

        {/* Logo */}
        <div className="animate-fade-in-up flex items-center gap-2 mb-10">
          <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-sm font-black bg-brand">R</span>
          <span className="text-base font-bold text-white">Recommendly</span>
        </div>

        {/* ── Orbit: categories circling the workshop ── */}
        <div className="animate-fade-in-up relative w-52 h-52 mb-10" style={{ animationDelay: '0.1s' }}>
          {/* Slowly rotating dashed ring */}
          <div className="mnt-ring absolute inset-0 rounded-full border-2 border-dashed border-white/10" />

          {/* Floating category icons around the ring */}
          {ORBIT.map(({ Icon, accent, angle }, i) => (
            <span key={angle} className="absolute left-1/2 top-1/2 -ml-[18px] -mt-[18px]"
              style={{ transform: `rotate(${angle}deg) translateY(-104px) rotate(-${angle}deg)` }}>
              <span className="mnt-float flex w-9 h-9 rounded-xl frost items-center justify-center shadow-lg shadow-black/30"
                style={{ animationDelay: `${i * 0.45}s` }}>
                <Icon className="w-4 h-4" style={{ color: accent }} />
              </span>
            </span>
          ))}

          {/* Breathing center with a wiggling wrench */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="mnt-breathe w-24 h-24 rounded-[2rem] frost-strong flex items-center justify-center">
              <Wrench className="mnt-wiggle w-9 h-9 text-blue-400" />
            </div>
          </div>
        </div>

        <h1 className="animate-fade-in-up font-black tracking-tight text-white mb-3"
          style={{ animationDelay: '0.2s', fontSize: 'clamp(1.9rem, 6vw, 2.6rem)' }}>
          Be right back<span className="text-brand">.</span>
        </h1>

        <p className="animate-fade-in-up text-slate-400 text-sm leading-relaxed mb-7 max-w-xs"
          style={{ animationDelay: '0.3s' }}>
          {message || 'We’re tightening a few screws behind the scenes. Check back in a few minutes.'}
        </p>

        {/* Indeterminate shimmer — something is happening */}
        <div className="animate-fade-in-up w-56 h-1.5 rounded-full bg-white/8 overflow-hidden mb-8"
          style={{ animationDelay: '0.4s' }}>
          <div className="mnt-shimmer h-full w-1/3 rounded-full bg-brand" />
        </div>

        <a href="/"
          className="animate-fade-in-up inline-flex items-center justify-center gap-2 px-6 py-2.5 text-white text-sm font-semibold rounded-full transition-all hover:-translate-y-0.5 shadow-[0_10px_30px_rgba(59,130,246,0.35)] hover:shadow-[0_14px_36px_rgba(59,130,246,0.45)] bg-brand"
          style={{ animationDelay: '0.5s' }}>
          Try again
        </a>

        <p className="animate-fade-in-up flex items-center gap-1.5 text-[11px] text-slate-600 mt-8"
          style={{ animationDelay: '0.6s' }}>
          Your recommendations are safe
          <Heart className="w-3 h-3 text-rose-400" style={{ fill: '#fb7185' }} />
        </p>
      </div>
    </div>
  )
}
