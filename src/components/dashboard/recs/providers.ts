import type { StreamingProvider } from '@/types'

// ── Direct deep links into streaming services ────────────────────
// TMDB provider IDs → service search URL for the given title.
const PROVIDER_SEARCH: Record<number, (q: string) => string> = {
  8:    q => `https://www.netflix.com/search?q=${q}`,            // Netflix
  1796: q => `https://www.netflix.com/search?q=${q}`,            // Netflix (ads)
  9:    q => `https://www.primevideo.com/search?phrase=${q}`,    // Amazon Prime Video
  119:  q => `https://www.primevideo.com/search?phrase=${q}`,    // Amazon Prime Video (region)
  10:   q => `https://www.amazon.com/s?k=${q}&i=instant-video`,  // Amazon Video (buy/rent)
  337:  q => `https://www.disneyplus.com/search?q=${q}`,         // Disney+
  350:  q => `https://tv.apple.com/search?term=${q}`,            // Apple TV+
  2:    q => `https://tv.apple.com/search?term=${q}`,            // Apple TV (store)
  3:    q => `https://play.google.com/store/search?q=${q}&c=movies`, // Google Play
  384:  q => `https://play.max.com/search?q=${q}`,               // HBO Max (legacy)
  1899: q => `https://play.max.com/search?q=${q}`,               // Max
  531:  q => `https://www.paramountplus.com/search/`,            // Paramount+ (no query support)
  192:  q => `https://www.youtube.com/results?search_query=${q}`,// YouTube
  35:   q => `https://www.rakuten.tv/sk/search?q=${q}`,          // Rakuten TV
  1773: q => `https://www.skyshowtime.com/search?q=${q}`,        // SkyShowtime
  11:   q => `https://mubi.com/en/search/films?query=${q}`,      // MUBI
  283:  q => `https://www.crunchyroll.com/search?q=${q}`,        // Crunchyroll
}

// Module-level cache: each title is fetched at most once per session
const providersCache = new Map<string, Promise<{ providers: StreamingProvider[]; link?: string }>>()

export function fetchLiveProviders(type: 'movie' | 'tv', id: number, country: string) {
  const key = `${type}:${id}:${country}`
  if (!providersCache.has(key)) {
    providersCache.set(key,
      fetch(`/api/providers?type=${type}&id=${id}&country=${country}`)
        .then(r => r.json())
        .catch(() => ({ providers: [] }))
    )
  }
  return providersCache.get(key)!
}

export function providerHref(p: StreamingProvider, title: string): string {
  const q = encodeURIComponent(title)
  const build = PROVIDER_SEARCH[p.provider_id]
  if (build) return build(q)
  // Unknown service — search it on Google with the title
  return `https://www.google.com/search?q=${encodeURIComponent(`${title} ${p.provider_name}`)}`
}
