'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import Avatar from '@/components/ui/Avatar'
import { LogOut, LayoutDashboard, Settings, User, ChevronDown } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types'
import { cn } from '@/lib/utils'
import BetaBadge from '@/components/ui/BetaBadge'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

export default function Navbar({ profile }: { profile: Profile }) {
  const router = useRouter()
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [menuOpen])

  async function handleLogout() {
    const supabase = createClient()
    try { await supabase.auth.signOut() } catch { /* offline — clear client state anyway */ }
    router.push('/auth/login')
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-50 flex justify-center pt-4 pb-2 px-4">
      <nav className="frost flex items-center gap-1 px-2 py-1.5 rounded-full shadow-xl shadow-black/30">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 px-3 py-1.5 mr-1 group">
          <span className="w-6 h-6 rounded-md flex items-center justify-center text-white text-xs font-black transition-transform group-hover:scale-110 group-hover:-rotate-6 bg-brand">R</span>
          <span className="text-sm font-bold tracking-tight text-white hidden sm:inline">Recommendly</span>
            <BetaBadge />
        </Link>

        <div className="w-px h-4 bg-white/10" />

        {/* Nav items */}
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
                active
                  ? 'bg-white/12 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/8'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          )
        })}

        {/* Avatar + dropdown */}
        <div className="relative ml-1" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(o => !o)}
            className="flex items-center gap-1 pl-1 pr-1.5 py-1 rounded-full hover:bg-white/8 transition-all"
          >
            <div className="w-7 h-7 rounded-full overflow-hidden bg-white/10 border border-white/20 flex-shrink-0">
              <Avatar src={profile.avatar_url} seed={profile.username} size={28} />
            </div>
            <ChevronDown className={cn('w-3 h-3 text-slate-400 transition-transform', menuOpen && 'rotate-180')} />
          </button>

          {menuOpen && (
            <div className="frost-strong absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden animate-pop-in">
              <div className="px-4 py-3 border-b border-white/8">
                <p className="text-sm font-semibold text-white truncate">{profile.display_name || profile.username}</p>
                <p className="text-xs text-slate-500 truncate">@{profile.username}</p>
              </div>
              <div className="p-1.5 flex flex-col">
                <Link
                  href={`/u/${profile.username}`}
                  target="_blank"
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

      </nav>
    </header>
  )
}
