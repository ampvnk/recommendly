import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import DesignManual from './DesignManual'

export const metadata: Metadata = {
  title: 'Design manual',
  robots: { index: false, follow: false, nocache: true },
}

export default async function DesignManualPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // Same gate as /admin: a non-admin is told the page does not exist rather
  // than that they lack permission, so its existence stays private.
  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()
  if (!adminRow) notFound()

  return <DesignManual />
}
