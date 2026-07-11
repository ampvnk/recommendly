'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Avatar from '@/components/ui/Avatar'
import { createClient } from '@/lib/supabase/client'
import { LayoutDashboard, ArrowRight, Settings, LogOut, ChevronDown, User, Menu, X } from 'lucide-react'

interface MiniProfile {
  username: string
  display_name: string | null
  avatar_url: string | null
}

export default function LandingNavbar() {
  const router = useRouter()
  const [profile, setProfile] = useState<MiniProfile | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const supabase = createClient()

    async function loadProfile(userId: string) {
      try {
        const { data } = await supabase
          .from('profiles')
          .select('username, display_name, avatar_url')
          .eq('id', userId)
          .single()
        setProfile(data ?? null)
      } catch {
        // Backend unreachable — fall back to a signed-out-looking navbar quietly
        setProfile(null)
      } finally {
        setLoaded(true)
      }
    }

    supabase.auth.getSession()
      .then(({ data }) => {
        if (data.session) loadProfile(data.session.user.id)
        else setLoaded(true)
      })
      .catch(() => setLoaded(true))
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) loadProfile(session.user.id)
      else { setProfile(null); setLoaded(true) }
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    if (!menuOpen) return
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onClick)
    return () => document.removeEventListener('pointerdown', onClick)
  }, [menuOpen])

  // Close mobile nav on outside click
  useEffect(() => {
    if (!navOpen) return
    function onClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setNavOpen(false)
    }
    document.addEventListener('pointerdown', onClick)
    return () => document.removeEventListener('pointerdown', onClick)
  }, [navOpen])

  async function handleLogout() {
    const supabase = createClient()
    try { await supabase.auth.signOut() } catch { /* offline */ }
    setMenuOpen(false)
    setProfile(null)
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-30 flex justify-center pt-4 px-4">
      <nav className="frost flex items-center gap-1 px-2 py-1.5 rounded-full shadow-xl shadow-black/30 max-w-[calc(100vw-2rem)]">
        <Link href="/" className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 sm:mr-1 group flex-shrink-0">
          <span className="w-6 h-6 rounded-md flex items-center justify-center text-white text-xs font-black transition-transform group-hover:scale-110 group-hover:-rotate-6 bg-brand">R</span>
          {/* Hide wordmark on mobile — makes room for Sign in + Get started (or Dashboard) */}
          <span className="text-sm font-bold tracking-tight text-white hidden sm:inline">Recommendly</span>
          <span className="px-1.5 py-0.5 rounded-md bg-blue-500/15 border border-blue-400/30 text-blue-300 text-[9px] font-bold tracking-wider uppercase leading-none">Beta</span>
        </Link>

        <div className="hidden md:block w-px h-4 bg-white/10" />

        {/* Section links — desktop */}
        <a href="#demo"
          className="hidden md:block px-3 py-1.5 rounded-full text-sm text-slate-400 hover:text-white hover:bg-white/8 transition-all">
          Live demo
        </a>
        <a href="#how-it-works"
          className="hidden md:block px-3 py-1.5 rounded-full text-sm text-slate-400 hover:text-white hover:bg-white/8 transition-all">
          How it works
        </a>
        <a href="#claim"
          className="hidden md:block px-3 py-1.5 rounded-full text-sm text-slate-400 hover:text-white hover:bg-white/8 transition-all">
          Claim username
        </a>

        <div className="hidden md:block w-px h-4 bg-white/10" />

        {profile ? (
          <>
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold text-white transition-all hover:-translate-y-px shadow-[0_8px_24px_rgba(59,130,246,0.35)] bg-brand"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard
            </Link>

            {/* Avatar + dropdown — desktop only (mobile uses the hamburger) */}
            <div className="relative ml-1 hidden md:block" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(o => !o)}
                className="flex items-center gap-1 pl-1 pr-1.5 py-1 rounded-full hover:bg-white/8 transition-all"
              >
                <div className="w-7 h-7 rounded-full overflow-hidden bg-white/10 border border-white/20 flex-shrink-0">
                  <Avatar src={profile.avatar_url} seed={profile.username} size={28} />
                </div>
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
              </button>

              {menuOpen && (
                <div className="frost-strong absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden animate-pop-in">
                  {/* Profile header */}
                  <div className="px-4 py-3 border-b border-white/8">
                    <p className="text-sm font-semibold text-white truncate">{profile.display_name || profile.username}</p>
                    <p className="text-xs text-slate-500 truncate">@{profile.username}</p>
                  </div>
                  <div className="p-1.5 flex flex-col">
                    <Link
                      href={`/u/${profile.username}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/8 transition-all"
                    >
                      <User className="w-4 h-4" /> My profile
                    </Link>
                    <Link
                      href="/dashboard/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/8 transition-all"
                    >
                      <Settings className="w-4 h-4" /> Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-red-400 hover:bg-red-500/10 transition-all text-left"
                    >
                      <LogOut className="w-4 h-4" /> Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : loaded ? (
          <>
            <Link
              href="/auth/login"
              className="px-2.5 sm:px-3 py-1.5 rounded-full text-sm text-slate-300 hover:text-white hover:bg-white/8 transition-all flex-shrink-0"
            >
              Sign in
            </Link>
            <Link
              href="/auth/register"
              className="group flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-sm font-semibold text-white transition-all hover:-translate-y-px shadow-[0_8px_24px_rgba(59,130,246,0.35)] flex-shrink-0 bg-brand"
            >
              Get started
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </>
        ) : (
          /* Avoid layout flash while session loads */
          <div className="w-20 h-7" />
        )}

        {/* Mobile hamburger — rightmost, holds section links (+ account menu when logged in) */}
        <div className="relative md:hidden flex-shrink-0" ref={navRef}>
          <button
            onClick={() => setNavOpen(o => !o)}
            aria-label="Menu"
            className="flex items-center justify-center w-9 h-9 rounded-full text-slate-200 hover:text-white hover:bg-white/10 transition-all"
          >
            {navOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {navOpen && (
            <div className="frost-strong absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden animate-pop-in p-1.5 flex flex-col">
              {[
                { href: '#demo', label: 'Live demo' },
                { href: '#how-it-works', label: 'How it works' },
                { href: '#faq', label: 'FAQ' },
                { href: '#claim', label: 'Claim username' },
              ].map(item => (
                <a key={item.href} href={item.href} onClick={() => setNavOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-sm text-slate-300 active:bg-white/10 hover:text-white hover:bg-white/8 transition-all">
                  {item.label}
                </a>
              ))}
              {profile && (
                <div className="border-t border-white/8 mt-1 pt-1 flex flex-col">
                  <Link href={`/u/${profile.username}`} onClick={() => setNavOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-slate-300 active:bg-white/10 hover:text-white hover:bg-white/8 transition-all">
                    <User className="w-4 h-4" /> My profile
                  </Link>
                  <Link href="/dashboard/settings" onClick={() => setNavOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-slate-300 active:bg-white/10 hover:text-white hover:bg-white/8 transition-all">
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  <button onClick={() => { setNavOpen(false); handleLogout() }}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-slate-300 active:bg-white/10 hover:text-red-400 hover:bg-red-500/10 transition-all text-left">
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}
