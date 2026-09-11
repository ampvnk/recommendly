import type { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'

const appUrl = process.env.NEXT_PUBLIC_APP_URL?.startsWith('https')
  ? process.env.NEXT_PUBLIC_APP_URL
  : 'https://rcmndly.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  // /auth/login is deliberately absent: it is noindex, and listing a page you
  // ask not to be indexed wastes crawl budget on every pass.
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${appUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${appUrl}/auth/register`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${appUrl}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${appUrl}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
  ]

  // Public profiles — best-effort; skip silently if the DB is unreachable
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('public_profiles')
      .select('username, created_at')
      .limit(5000)
    const profiles: MetadataRoute.Sitemap = (data ?? []).map(p => ({
      url: `${appUrl}/u/${p.username}`,
      lastModified: p.created_at ? new Date(p.created_at) : now,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }))
    return [...staticPages, ...profiles]
  } catch {
    return staticPages
  }
}
