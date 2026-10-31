import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { CircleCheck, TriangleAlert, Rocket } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import AdminTabs, { type AdminStats, type FeedbackRow } from './AdminTabs'
import { type AdminUserRow } from './actions'
import SiteNav from '@/components/SiteNav'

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

  // Users — needs migration 021 (admin_list_users RPC)
  const { data: userRows, error: usersError } = await supabase
    .rpc('admin_list_users', { search: null, lim: 100 })

  return (
    <div className="relative min-h-screen">

      <SiteNav />

      <main className="relative z-10 max-w-xl mx-auto px-4 py-10">
        {/* Title + always-visible site status */}
        <div className="flex items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-ink">Admin</h1>
            <p className="text-ink-3 text-sm mt-0.5">Operations panel, visible only to admins.</p>
          </div>
          <span className={!mnt.enabled
            ? 'flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border bg-success/10 border-success/30 text-success flex-shrink-0'
            : mnt.mode === 'coming_soon'
              ? 'flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border bg-brand/10 border-brand/30 text-brand-ink flex-shrink-0'
              : 'flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border bg-warning/10 border-warning/30 text-warning flex-shrink-0'}>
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
          users={(userRows ?? []) as AdminUserRow[]}
          usersAvailable={!usersError}
          maintenanceEnabled={!!mnt.enabled}
          maintenanceMode={mnt.mode === 'coming_soon' ? 'coming_soon' : 'maintenance'}
          maintenanceMessage={mnt.message ?? ''}
        />
      </main>
    </div>
  )
}
