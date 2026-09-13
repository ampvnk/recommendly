import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import SiteNav from '@/components/SiteNav'
import SettingsForm from './SettingsForm'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/auth/login')

  return (
    <div className="min-h-screen">
      <SiteNav initialProfile={profile} />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-black tracking-tight text-ink">Settings</h1>
          <p className="text-ink-2 text-sm mt-1">Update your profile and account</p>
        </div>
        <SettingsForm profile={profile} email={user.email ?? ''} />
      </main>
    </div>
  )
}
