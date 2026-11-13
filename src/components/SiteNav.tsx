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
import Logo from '@/components/ui/Logo'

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
    // A bar, not a floating pill: it sits on the page rather than hovering
    // over it, and a single hairline does the separating that a shadow and a
    // blurred capsule were doing before.
    <header className="sticky top-0 z-50 bg-surface border-b border-line">
      {/* px-3 on a phone: with a labelled Dashboard, the theme icon, the
          avatar and the menu button, 4 units of padding put the bar 8px over
          375 and the whole page scrolled sideways. */}
      <nav className="max-w-5xl mx-auto flex items-center gap-1 px-3 sm:px-4 h-14">

        {back && (
          <>
            <Link href="/" className={cn(linkCls, 'flex items-center gap-1.5 flex-shrink-0 -ml-2')}>
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </Link>
            {/* Decoration, and the first thing to drop: with Back, the theme
                switch and Get started, the auth bar was 6px over 320. */}
            <span className="w-px h-4 bg-line mx-1 hidden min-[360px]:block" />
          </>
        )}

        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 pr-3 group flex-shrink-0">
          {/* The mark is never rotated, so no hover flourish on it. */}
          <Logo size={28} />
          <span className="font-display text-[21px] font-bold leading-none text-ink hidden sm:inline" style={{ letterSpacing: '-0.04em' }}>recommendly</span>
          {/* Below 360px the bar cannot hold the badge as well as a labelled
              Dashboard, the theme switch and the account — and the badge is
              the only one of them that is not a control. */}
          <BetaBadge className="hidden min-[360px]:inline-block" />
        </Link>

        {/* Section links — landing only, desktop */}
        {sections && (
          <>
            {SECTIONS.map(s => (
              <a key={s.href} href={s.href} className={cn(linkCls, 'hidden md:block')}>{s.label}</a>
            ))}
          </>
        )}

        {/* Dashboard — always one tap away while signed in, on every page and
            every screen size. Label collapses to the icon when space is tight.

            The one coloured thing among the links, because it is the only one
            that leads anywhere a signed-in person wants to go; wearing the
            same grey as "FAQ" it disappeared. Still a wash and not the brand
            gradient: the gradient belongs to the primary CTA alone. On the
            dashboard itself it drops to a plain current-page chip, since a
            button pointing at the page you are on is noise. */}
        {profile && (
          <Link
            href="/dashboard"
            aria-label="Dashboard"
            aria-current={pathname === '/dashboard' ? 'page' : undefined}
            className={cn(
              'flex items-center gap-1.5 flex-shrink-0 px-3 py-1.5 rounded-ui border',
              'text-sm font-bold transition-colors',
              pathname === '/dashboard'
                ? 'bg-sunken border-line text-ink-2'
                : 'hover:brightness-95'
            )}
            style={pathname === '/dashboard' ? undefined : {
              background: 'var(--brand-wash)',
              borderColor: 'color-mix(in srgb, var(--brand) 32%, transparent)',
              color: 'var(--brand-ink)',
            }}
          >
            <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
            <span>Dashboard</span>
          </Link>
        )}

        {/* Push the account cluster to the far edge */}
        <span className="flex-1" />

        <span className="hidden sm:block flex-shrink-0 mr-1"><ThemeToggle /></span>
        <span className="sm:hidden flex-shrink-0 mr-1"><ThemeToggle compact /></span>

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
              {/* The chevron is an affordance for a mouse; on a phone the
                  photo is obviously tappable and the width is needed. */}
              <ChevronDown className={cn('w-3.5 h-3.5 text-ink-3 transition-transform hidden sm:block', menuOpen && 'rotate-180')} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 rounded-xl overflow-hidden animate-pop-in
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
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-2 hover:text-danger hover:bg-danger/10 transition-all text-left border-t border-line mt-1 pt-2.5">
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : loaded ? (
          <>
            <Link href="/auth/login" className={cn(linkCls, 'flex-shrink-0 hidden sm:block')}>
              Sign in
            </Link>
            <Link href="/auth/register"
              className="group flex items-center gap-1.5 h-9 px-4 rounded-ui text-sm font-semibold text-white transition-all flex-shrink-0 bg-brand ml-1">
              Get started
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </>
        ) : (
          /* reserve the width so the bar does not jump while the session resolves */
          <div className="w-[8.5rem] h-9" />
        )}

        {/* Mobile menu — section links and, when signed out, sign-in. The
            theme switch used to live here; it is in the bar now, so on a
            signed-in page away from the landing there is nothing left to show
            and the button does not render at all. */}
        <div className={cn('relative sm:hidden flex-shrink-0 ml-1',
          !sections && profile && 'hidden')} ref={navRef}>
          <button onClick={() => setNavOpen(o => !o)} aria-label="Menu" aria-expanded={navOpen}
            className="flex items-center justify-center w-9 h-9 rounded-lg text-ink-2 hover:text-ink hover:bg-sunken transition-all">
            {navOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          {navOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-surface border border-line-firm shadow-lift overflow-hidden animate-pop-in flex flex-col">
              {sections && (
                <div className="p-1.5 flex flex-col">
                  {SECTIONS.map(x => (
                    <a key={x.href} href={x.href} onClick={() => setNavOpen(false)}
                      className="px-3 py-2.5 rounded-lg text-sm font-medium text-ink-2 active:bg-sunken hover:text-ink hover:bg-sunken transition-all">
                      {x.label}
                    </a>
                  ))}
                </div>
              )}
              {!profile && loaded && (
                <div className={cn('p-1.5', sections && 'border-t border-line')}>
                  <Link href="/auth/login" onClick={() => setNavOpen(false)}
                    className="block px-3 py-2.5 rounded-lg text-sm font-medium text-ink-2 hover:text-ink hover:bg-sunken transition-all">
                    Sign in
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}
