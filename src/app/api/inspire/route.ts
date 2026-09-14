import { NextRequest, NextResponse } from 'next/server'
import type { Category, ItemMetadata } from '@/types'
import { getCountry } from '@/lib/countries'
import { rateLimit, getClientIp } from '@/lib/rate-limit'

/**
 * What is popular right now, per shelf, for the poster strip on /r/[token].
 *
 * A stranger who opens someone's link often knows they want to send something
 * and not what. This is the answer to that, in pictures.
 *
 * Every source here is one already used by /api/search, so no new key and no
 * new failure mode. Each is cached for six hours — "popular this week" does
 * not change by the minute, and this runs for every visitor of every link.
 */

interface Pick { title: string; metadata: ItemMetadata }

const REVALIDATE = 60 * 60 * 6
// Generous on purpose: Apple's country charts answer in ~3s cold, and a miss
// costs six hours of no inspiration at all, while a slow hit costs nothing —
// the strip loads after the form is already usable.
const TIMEOUT = 8000

async function get(url: string) {
  const res = await fetch(url, { next: { revalidate: REVALIDATE }, signal: AbortSignal.timeout(TIMEOUT) })
  return res.ok ? res.json() : null
}

/** Movies and series: TMDB's trending list, which is what it is best at. */
async function tmdbTrending(type: 'movie' | 'tv', lang: string, region: string): Promise<Pick[]> {
  const key = process.env.TMDB_API_KEY
  if (!key) return []
  const data = await get(
    `https://api.themoviedb.org/3/trending/${type}/week?api_key=${key}&language=${lang}&region=${region}`
  )
  return ((data?.results ?? []) as Record<string, unknown>[])
    .filter(x => x.poster_path)
    .slice(0, 14)
    .map(x => ({
      title: (x.title ?? x.name) as string,
      metadata: {
        poster_url: `https://image.tmdb.org/t/p/w200${x.poster_path}`,
        year: ((x.release_date ?? x.first_air_date) as string | undefined)?.slice(0, 4),
        tmdb_id: x.id as number,
      },
    }))
}

/** Games: RAWG, ordered by how many people added them lately. */
async function rawgPopular(): Promise<Pick[]> {
  const key = process.env.RAWG_API_KEY
  if (!key) return []
  const year = new Date().getFullYear()
  const data = await get(
    `https://api.rawg.io/api/games?key=${key}&dates=${year - 1}-01-01,${year}-12-31&ordering=-added&page_size=14`
  )
  return ((data?.results ?? []) as Record<string, unknown>[])
    .filter(x => x.background_image)
    .map(x => ({
      title: x.name as string,
      metadata: {
        poster_url: x.background_image as string,
        year: (x.released as string | undefined)?.slice(0, 4),
      },
    }))
}

/**
 * Music, books and podcasts: Apple's marketing RSS, the same catalogue the
 * iTunes search already returns, so a pick from here looks like a pick from
 * the search box. Falls back to the US chart for countries Apple does not
 * publish one for.
 */
async function appleChart(kind: 'music' | 'books' | 'podcasts', country: string): Promise<Pick[]> {
  const path = {
    music: 'music/most-played/15/songs.json',
    books: 'books/top-free/15/books.json',
    podcasts: 'podcasts/top/15/podcasts.json',
  }[kind]
  const cc = country.toLowerCase()
  const data = (await get(`https://rss.marketingtools.apple.com/api/v2/${cc}/${path}`))
    ?? (await get(`https://rss.marketingtools.apple.com/api/v2/us/${path}`))

  return ((data?.feed?.results ?? []) as Record<string, unknown>[])
    .filter(x => x.artworkUrl100)
    .map(x => ({
      title: x.name as string,
      metadata: {
        poster_url: (x.artworkUrl100 as string).replace('100x100', '300x300'),
        ...(kind === 'music' ? { artist: x.artistName as string } : {}),
        ...(kind === 'books' ? { author: x.artistName as string } : {}),
        ...(kind === 'podcasts' ? { author: x.artistName as string } : {}),
      },
    }))
}

export async function GET(request: NextRequest) {
  if (!rateLimit(`inspire:${getClientIp(request)}`, 20, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const category = (request.nextUrl.searchParams.get('category') ?? 'movies') as Category
  const country = getCountry(request.nextUrl.searchParams.get('country') ?? 'US')

  try {
    let picks: Pick[] = []
    switch (category) {
      case 'movies':   picks = await tmdbTrending('movie', country.tmdbLang, country.tmdbRegion); break
      case 'series':   picks = await tmdbTrending('tv', country.tmdbLang, country.tmdbRegion); break
      case 'games':    picks = await rawgPopular(); break
      case 'music':    picks = await appleChart('music', country.code); break
      case 'books':    picks = await appleChart('books', country.code); break
      case 'podcasts': picks = await appleChart('podcasts', country.code); break
      // Places are local to whoever is reading. There is no chart that would
      // mean anything to a stranger, so this shelf gets no strip.
      case 'places':   picks = []; break
    }
    return NextResponse.json({ picks })
  } catch {
    // Inspiration is a nicety. If a chart is down the form still works.
    return NextResponse.json({ picks: [] })
  }
}
