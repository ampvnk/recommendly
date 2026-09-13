import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Wrench, Heart } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import DeadEnd from '@/components/states/DeadEnd'

export const metadata: Metadata = {
  title: 'Down for maintenance',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

/**
 * The proxy rewrites every public path here while maintenance is on, and
 * serves it as 503 so crawlers back off instead of indexing the notice.
 *
 * There is no nav: during maintenance every link in it goes nowhere.
 */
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
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="flex items-center gap-2 mb-10">
        <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-sm font-black bg-brand">R</span>
        <span className="text-base font-bold text-ink">Recommendly</span>
      </div>

      <DeadEnd
        icon={Wrench}
        tone="var(--cat-books)"
        title="Back within the hour"
        body={message || 'We’re tightening a few screws behind the scenes. Nothing is lost, and nothing needs doing on your side.'}
        footer={
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink-3">
            Your recommendations are safe
            <Heart className="w-3 h-3" style={{ color: 'var(--cat-places)', fill: 'var(--cat-places)' }} />
          </p>
        }
      >
        {/* Indeterminate, because we genuinely do not know how long it takes.
            A fake countdown would be worse than no number at all. */}
        <div className="w-56 h-1.5 rounded-full bg-sunken overflow-hidden">
          <div className="mnt-shimmer h-full w-1/3 rounded-full bg-brand" />
        </div>
        {/* A full reload, not a client transition: the point is to re-ask the
            proxy whether maintenance is still on. */}
        <a
          href="/"
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-ui text-white text-sm font-bold bg-brand shadow-lift transition-transform hover:-translate-y-0.5"
        >
          Try again
        </a>
      </DeadEnd>
    </div>
  )
}
