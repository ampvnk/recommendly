import type { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'

const appUrl = process.env.NEXT_PUBLIC_APP_URL?.startsWith('https')
  ? process.env.NEXT_PUBLIC_APP_URL
  : 'https://rcmndly.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${appUrl}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${appUrl}/auth/register`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${appUrl}/auth/login`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${appUrl}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${appUrl}/terms`, changeFrequency: 'yearly', priority: 0.2 },
  ]

  // Public profiles — best-effort; skip silently if the DB is unreachable
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('public_profiles')
      .select('username')
      .limit(1000)
    const profiles: MetadataRoute.Sitemap = (data ?? []).map(p => ({
      url: `${appUrl}/u/${p.username}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }))
    return [...staticPages, ...profiles]
  } catch {
    return staticPages
  }
}
