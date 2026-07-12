import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CircleCheck, TriangleAlert, Rocket } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import BetaBadge from '@/components/ui/BetaBadge'
import AdminTabs, { type AdminStats, type FeedbackRow } from './AdminTabs'
import { type InboundEmail } from './InboxPanel'

type InboxProp = InboundEmail[]

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // Not an admin → pretend this page doesn't exist
  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()
  if (!adminRow) notFound()

  const { data: setting } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', 'maintenance')
    .maybeSingle()
  const mnt = (setting?.value ?? {}) as { enabled?: boolean; mode?: 'maintenance' | 'coming_soon'; message?: string | null }

  // Aggregates via security-definer RPC (RLS would hide other users' data)
  const { data: statsData } = await supabase.rpc('admin_stats')
  const stats = (statsData ?? null) as AdminStats | null

  // Feedback — needs the admin policies from migration 012
  const { data: feedbackRows, error: feedbackError } = await supabase
    .from('feedback')
    .select('id, type, message, email, page, created_at, resolved')
    .order('created_at', { ascending: false })
    .limit(100)

  // Inbox — inbound emails (migration 016). Errors if the table doesn't exist yet.
  const { data: inboxRows, error: inboxError } = await supabase
    .from('inbound_emails')
    .select('id, from_address, to_address, subject, text_body, html_body, received_at, is_read, is_archived')
    .order('received_at', { ascending: false })
    .limit(100)

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full blur-[150px]"
          style={{ background: 'rgba(37,99,235,0.20)' }} />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[140px]"
          style={{ background: 'rgba(124,58,237,0.13)' }} />
      </div>

      <header className="sticky top-0 z-20 flex justify-center pt-4 px-4">
        <nav className="frost flex items-center gap-2 px-4 py-2 rounded-full shadow-xl shadow-black/30">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <span className="w-5 h-5 rounded-md flex items-center justify-center text-white text-[10px] font-black transition-transform group-hover:scale-110 group-hover:-rotate-6 bg-brand">R</span>
            <span className="text-xs font-bold tracking-tight text-white">Recommendly</span>
            <BetaBadge />
          </Link>
          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400 border-l border-white/10 pl-2 ml-1">Admin</span>
        </nav>
      </header>

      <main className="relative z-10 max-w-xl mx-auto px-4 py-10">
        {/* Title + always-visible site status */}
        <div className="flex items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white">Admin</h1>
            <p className="text-slate-500 text-sm mt-0.5">Operations panel — visible only to admins.</p>
          </div>
          <span className={!mnt.enabled
            ? 'flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border bg-green-500/10 border-green-500/30 text-green-400 flex-shrink-0'
            : mnt.mode === 'coming_soon'
              ? 'flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border bg-violet-500/10 border-violet-500/30 text-violet-400 flex-shrink-0'
              : 'flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border bg-amber-500/10 border-amber-500/30 text-amber-400 flex-shrink-0'}>
            {!mnt.enabled
              ? <><CircleCheck className="w-3 h-3" /> Live</>
              : mnt.mode === 'coming_soon'
                ? <><Rocket className="w-3 h-3" /> Coming soon</>
                : <><TriangleAlert className="w-3 h-3" /> Maintenance</>}
          </span>
        </div>

        <AdminTabs
          stats={stats}
          feedback={(feedbackRows ?? []) as FeedbackRow[]}
          feedbackAvailable={!feedbackError}
          inbox={(inboxRows ?? []) as InboxProp}
          inboxAvailable={!inboxError}
          maintenanceEnabled={!!mnt.enabled}
          maintenanceMode={mnt.mode === 'coming_soon' ? 'coming_soon' : 'maintenance'}
          maintenanceMessage={mnt.message ?? ''}
        />
      </main>
    </div>
  )
}
