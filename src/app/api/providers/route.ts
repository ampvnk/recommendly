import { NextRequest, NextResponse } from 'next/server'
import type { StreamingProvider } from '@/types'
import { getCountry } from '@/lib/countries'
import { rateLimit, getClientIp } from '@/lib/rate-limit'

// Streaming providers for a single TMDB title — called once when the user
// picks a search result, instead of for every result while typing.
export async function GET(request: NextRequest) {
  if (!rateLimit(`providers:${getClientIp(request)}`, 150, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const apiKey = process.env.TMDB_API_KEY
  const type = request.nextUrl.searchParams.get('type')
  const id = Number(request.nextUrl.searchParams.get('id'))
  const countryCode = request.nextUrl.searchParams.get('country') ?? 'US'

  if (!apiKey || (type !== 'movie' && type !== 'tv') || !Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ providers: [], link: undefined })
  }

  const region = getCountry(countryCode).tmdbRegion

  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/${type}/${id}/watch/providers?api_key=${apiKey}`,
      { next: { revalidate: 86400 }, signal: AbortSignal.timeout(5000) }
    )
    if (!res.ok) return NextResponse.json({ providers: [], link: undefined })
    const data = await res.json()
    const regionData = data.results?.[region]
    if (!regionData) return NextResponse.json({ providers: [], link: undefined })

    const providers: StreamingProvider[] = []
    const seen = new Set<number>()
    for (const kind of ['flatrate', 'free', 'rent', 'buy'] as const) {
      for (const p of regionData[kind] ?? []) {
        if (!seen.has(p.provider_id)) {
          seen.add(p.provider_id)
          providers.push({
            provider_id: p.provider_id,
            provider_name: p.provider_name,
            logo_path: p.logo_path,
            display_priority: p.display_priority,
            type: kind,
          })
        }
      }
    }
    // Streaming (flatrate/free) first, stores (rent/buy) after
    const kindRank = { flatrate: 0, free: 1, rent: 2, buy: 3 } as const
    providers.sort((a, b) =>
      kindRank[a.type] - kindRank[b.type] || a.display_priority - b.display_priority)

    return NextResponse.json({ providers: providers.slice(0, 6), link: regionData.link })
  } catch {
    return NextResponse.json({ providers: [], link: undefined })
  }
}
