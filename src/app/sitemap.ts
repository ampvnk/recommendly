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
    // Same migration-024 tolerance as the profile page: without the fallback a
    // missing column would empty the sitemap of every profile.
    let { data } = await supabase
      .from('public_profiles')
      .select('username, created_at, profile_indexable')
      .limit(5000)
    if (!data) {
      const legacy = await supabase
        .from('public_profiles')
        .select('username, created_at')
        .limit(5000)
      data = legacy.data as typeof data
    }
    const profiles: MetadataRoute.Sitemap = (data ?? [])
      // profile_indexable is undefined until migration 024 runs; treat that as
      // opted in, which is the column default.
      .filter(p => p.profile_indexable ?? true)
      .map(p => ({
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
