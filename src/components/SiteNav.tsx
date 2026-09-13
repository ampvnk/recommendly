'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  ArrowLeft, ArrowRight, LayoutDashboard, Menu, X, ChevronDown, User, Settings, LogOut
} from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import BetaBadge from '@/components/ui/BetaBadge'
import ThemeToggle from '@/components/ThemeToggle'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

export interface NavProfile {
  username: string
  display_name: string | null
  avatar_url: string | null
}

const SECTIONS = [
  { href: '/#demo', label: 'How it looks' },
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
  const pathname = usePathname()
  const router = useRouter()
  const [profile, setProfile] = useState<NavProfile | null>(initialProfile)
  const [loaded, setLoaded] = useState(!!initialProfile)
  const [navOpen, setNavOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const navRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)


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

  // Close the mobile section popper on outside click
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setNavOpen(false)
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onClick)
    return () => document.removeEventListener('pointerdown', onClick)
  }, [])

  async function handleLogout() {
    const supabase = createClient()
    try { await supabase.auth.signOut() } catch { /* offline, clear locally anyway */ }
    setMenuOpen(false)
    setProfile(null)
    router.push('/')
    router.refresh()
  }

  const linkCls = 'px-3 py-2 rounded-full text-sm font-medium text-ink-2 hover:text-ink hover:bg-sunken transition-all'

  return (
    <header className="sticky top-0 z-50 flex justify-center pt-3 sm:pt-4 px-3 pb-2">
      <nav className="frost flex items-center gap-1 px-2 py-1.5 rounded-full shadow-card  max-w-[calc(100vw-1.5rem)]">

        {back && (
          <>
            <Link href="/" className={cn(linkCls, 'flex items-center gap-1.5 flex-shrink-0')}>
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back</span>
            </Link>
            <span className="w-px h-4 bg-sunken" />
          </>
        )}

        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 group flex-shrink-0">
          <span className="w-6 h-6 rounded-md flex items-center justify-center text-white text-xs font-black transition-transform group-hover:scale-110 group-hover:-rotate-6 bg-brand">R</span>
          <span className="text-sm font-bold tracking-tight text-ink hidden sm:inline">Recommendly</span>
          <BetaBadge />
        </Link>

        {/* Section links — landing only, desktop */}
        {sections && (
          <>
            <span className="hidden md:block w-px h-4 bg-sunken" />
            {SECTIONS.map(s => (
              <a key={s.href} href={s.href} className={cn(linkCls, 'hidden md:block')}>{s.label}</a>
            ))}
          </>
        )}

        {/* Dashboard — always one tap away while signed in, on every page and
            every screen size. Label collapses to the icon when space is tight. */}
        {profile && (
          <>
            <span className="w-px h-4 bg-sunken flex-shrink-0" />
            <Link href="/dashboard" aria-label="Dashboard"
              className={cn(linkCls, 'flex items-center gap-1.5 flex-shrink-0',
                pathname === '/dashboard' && 'bg-sunken text-ink')}>
              <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          </>
        )}

        <span className="w-px h-4 bg-sunken flex-shrink-0" />

        <span className="hidden sm:block flex-shrink-0"><ThemeToggle /></span>

        {/* ── Right side ── */}
        {profile ? (
          <div className="relative ml-0.5 flex-shrink-0" ref={menuRef}>
            <button
              data-tour="account"
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Account menu"
              aria-expanded={menuOpen}
              className="flex items-center gap-1 pl-1 pr-1.5 py-1 rounded-full hover:bg-sunken transition-all"
            >
              <span className={cn(
                'w-8 h-8 rounded-full overflow-hidden bg-sunken border-2 flex-shrink-0 block transition-all',
                menuOpen ? 'border-brand' : 'border-line-firm'
              )}>
                <Avatar src={profile.avatar_url} seed={profile.username} size={32} className="w-full h-full object-cover" />
              </span>
              <ChevronDown className={cn('w-3.5 h-3.5 text-ink-3 transition-transform', menuOpen && 'rotate-180')} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl overflow-hidden animate-pop-in
                bg-surface border border-line-firm shadow-lift">
                <div className="flex items-center gap-2.5 px-4 py-3 border-b border-line">
                  <span className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 border border-line block">
                    <Avatar src={profile.avatar_url} seed={profile.username} size={36} className="w-full h-full object-cover" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-ink truncate">{profile.display_name || profile.username}</span>
                    <span className="block text-xs text-ink-3 truncate">@{profile.username}</span>
                  </span>
                </div>
                <div className="p-1.5 flex flex-col">
                  <Link href={`/u/${profile.username}`} target="_blank" onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-2 hover:text-ink hover:bg-sunken transition-all">
                    <User className="w-4 h-4" /> My public profile
                  </Link>
                  <Link href="/dashboard/settings" onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-2 hover:text-ink hover:bg-sunken transition-all">
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  <button onClick={handleLogout}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-2 hover:text-red-700 hover:bg-red-50 transition-all text-left border-t border-line mt-1 pt-2.5">
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : loaded ? (
          <>
            <Link href="/auth/login"
              className="px-2.5 sm:px-3 py-2 rounded-full text-sm font-medium text-ink hover:text-ink hover:bg-sunken transition-all flex-shrink-0">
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
              className="flex items-center justify-center w-9 h-9 rounded-full text-ink hover:text-ink hover:bg-sunken transition-all">
              {navOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            {navOpen && (
              <div className="frost-strong absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-card  overflow-hidden animate-pop-in p-1.5 flex flex-col">
                {SECTIONS.map(s => (
                  <a key={s.href} href={s.href} onClick={() => setNavOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-sm font-medium text-ink-2 active:bg-sunken hover:text-ink hover:bg-sunken transition-all">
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
