import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/dashboard/Navbar'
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
    <div className="min-h-screen relative">
      {/* Background blobs — same language as dashboard/landing */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full blur-[150px]"
          style={{ background: 'rgba(37,99,235,0.22)' }} />
        <div className="absolute top-[20%] right-[-10%] w-[45%] h-[45%] rounded-full blur-[140px]"
          style={{ background: 'rgba(124,58,237,0.14)' }} />
        <div className="absolute bottom-[-15%] left-[20%] w-[50%] h-[50%] rounded-full blur-[160px]"
          style={{ background: 'rgba(29,78,216,0.16)' }} />
      </div>

      <Navbar profile={profile} />
      <main className="relative z-10 max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-black tracking-tight text-white">Settings</h1>
          <p className="text-slate-400 text-sm mt-1">Update your profile and account</p>
        </div>
        <SettingsForm profile={profile} email={user.email ?? ''} />
      </main>
    </div>
  )
}
