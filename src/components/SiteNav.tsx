'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  ArrowLeft, ArrowRight, ChevronDown, LayoutDashboard, LogOut,
  Menu, Settings, User, X,
} from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import BetaBadge from '@/components/ui/BetaBadge'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

export interface NavProfile {
  username: string
  display_name: string | null
  avatar_url: string | null
}

const SECTIONS = [
  { href: '/#demo', label: 'Live demo' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#faq', label: 'FAQ' },
]

/**
 * The one navigation bar, used on every page.
 *
 * Signed out → Sign in + Get started. Signed in → their photo with a menu.
 * Auth state is resolved client-side so any page (static or server-rendered)
 * can drop this in; pages that already know the profile pass `initialProfile`
 * to skip the flash.
 */
export default function SiteNav({
  sections = false,
  back = false,
  initialProfile = null,
}: {
  /** landing-style in-page section links */
  sections?: boolean
  /** show a "Back" link (legal / auth pages) */
  back?: boolean
  initialProfile?: NavProfile | null
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [profile, setProfile] = useState<NavProfile | null>(initialProfile)
  const [loaded, setLoaded] = useState(!!initialProfile)
  const [menuOpen, setMenuOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLDivElement>(null)


  useEffect(() => {
    const supabase = createClient()
    async function load(userId: string) {
      try {
        const { data } = await supabase
          .from('profiles')
          .select('username, display_name, avatar_url')
          .eq('id', userId)
          .single()
        setProfile(data ?? null)
      } catch {
        setProfile(null)
      } finally {
        setLoaded(true)
      }
    }
    supabase.auth.getSession()
      .then(({ data }) => { if (data.session) load(data.session.user.id); else setLoaded(true) })
      .catch(() => setLoaded(true))
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) load(session.user.id)
      else { setProfile(null); setLoaded(true) }
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  // Close poppers on outside click
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
      if (navRef.current && !navRef.current.contains(e.target as Node)) setNavOpen(false)
    }
    document.addEventListener('pointerdown', onClick)
    return () => document.removeEventListener('pointerdown', onClick)
  }, [])

  async function handleLogout() {
    const supabase = createClient()
    try { await supabase.auth.signOut() } catch { /* offline — clear locally anyway */ }
    setMenuOpen(false)
    setProfile(null)
    router.push('/')
    router.refresh()
  }

  const linkCls = 'px-3 py-2 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-all'

  return (
    <header className="sticky top-0 z-50 flex justify-center pt-3 sm:pt-4 px-3 pb-2">
      <nav className="frost flex items-center gap-1 px-2 py-1.5 rounded-full shadow-xl shadow-black/40 max-w-[calc(100vw-1.5rem)]">

        {back && (
          <>
            <Link href="/" className={cn(linkCls, 'flex items-center gap-1.5 flex-shrink-0')}>
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back</span>
            </Link>
            <span className="w-px h-4 bg-white/10" />
          </>
        )}

        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 group flex-shrink-0">
          <span className="w-6 h-6 rounded-md flex items-center justify-center text-white text-xs font-black transition-transform group-hover:scale-110 group-hover:-rotate-6 bg-brand">R</span>
          <span className="text-sm font-bold tracking-tight text-white hidden sm:inline">Recommendly</span>
          <BetaBadge />
        </Link>

        {/* Section links — landing only, desktop */}
        {sections && (
          <>
            <span className="hidden md:block w-px h-4 bg-white/10" />
            {SECTIONS.map(s => (
              <a key={s.href} href={s.href} className={cn(linkCls, 'hidden md:block')}>{s.label}</a>
            ))}
          </>
        )}

        {/* Dashboard — always one tap away while signed in, on every page and
            every screen size. Label collapses to the icon when space is tight. */}
        {profile && (
          <>
            <span className="w-px h-4 bg-white/10 flex-shrink-0" />
            <Link href="/dashboard" aria-label="Dashboard"
              className={cn(linkCls, 'flex items-center gap-1.5 flex-shrink-0',
                pathname === '/dashboard' && 'bg-white/12 text-white')}>
              <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          </>
        )}

        <span className="w-px h-4 bg-white/10 flex-shrink-0" />

        {/* ── Right side ── */}
        {profile ? (
          <div className="relative ml-0.5 flex-shrink-0" ref={menuRef}>
            <button
              data-tour="account"
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Account menu"
              className="flex items-center gap-1 pl-1 pr-1.5 py-1 rounded-full hover:bg-white/10 transition-all"
            >
              <span className="w-8 h-8 rounded-full overflow-hidden bg-white/10 border-2 border-white/20 flex-shrink-0 block">
                <Avatar src={profile.avatar_url} seed={profile.username} size={32} className="w-full h-full object-cover" />
              </span>
              <ChevronDown className={cn('w-3.5 h-3.5 text-slate-400 transition-transform', menuOpen && 'rotate-180')} />
            </button>

            {menuOpen && (
              <div className="frost-strong absolute right-0 top-full mt-2 w-56 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden animate-pop-in">
                <div className="flex items-center gap-2.5 px-4 py-3 border-b border-white/8">
                  <span className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 border border-white/15 block">
                    <Avatar src={profile.avatar_url} seed={profile.username} size={36} className="w-full h-full object-cover" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-white truncate">{profile.display_name || profile.username}</span>
                    <span className="block text-xs text-slate-500 truncate">@{profile.username}</span>
                  </span>
                </div>
                <div className="p-1.5 flex flex-col">
                  <Link href="/dashboard" onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/8 transition-all">
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </Link>
                  <Link href={`/u/${profile.username}`} target="_blank" onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/8 transition-all">
                    <User className="w-4 h-4" /> My public profile
                  </Link>
                  <Link href="/dashboard/settings" onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/8 transition-all">
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  <button onClick={handleLogout}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-red-400 hover:bg-red-500/10 transition-all text-left">
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : loaded ? (
          <>
            <Link href="/auth/login"
              className="px-2.5 sm:px-3 py-2 rounded-full text-sm font-medium text-slate-200 hover:text-white hover:bg-white/10 transition-all flex-shrink-0">
              Sign in
            </Link>
            <Link href="/auth/register"
              className="group flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-sm font-bold text-white transition-all hover:-translate-y-px shadow-[0_8px_24px_rgba(59,130,246,0.4)] flex-shrink-0 bg-brand">
              Get started
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </>
        ) : (
          /* keep the pill from jumping while the session resolves */
          <div className="w-[8.5rem] h-9" />
        )}

        {/* Mobile hamburger — section links only */}
        {sections && (
          <div className="relative md:hidden flex-shrink-0" ref={navRef}>
            <button onClick={() => setNavOpen(o => !o)} aria-label="Menu"
              className="flex items-center justify-center w-9 h-9 rounded-full text-slate-200 hover:text-white hover:bg-white/10 transition-all">
              {navOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            {navOpen && (
              <div className="frost-strong absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden animate-pop-in p-1.5 flex flex-col">
                {SECTIONS.map(s => (
                  <a key={s.href} href={s.href} onClick={() => setNavOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 active:bg-white/10 hover:text-white hover:bg-white/8 transition-all">
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  )
}
