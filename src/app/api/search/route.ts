import { NextRequest, NextResponse } from 'next/server'
import type { Category, ItemMetadata } from '@/types'
import { getCountry } from '@/lib/countries'
import { rateLimit, getClientIp } from '@/lib/rate-limit'

interface SearchResult {
  title: string
  metadata: ItemMetadata
}

async function searchTMDB(
  query: string,
  type: 'movie' | 'tv',
  region: string,
  lang: string
): Promise<SearchResult[]> {
  const apiKey = process.env.TMDB_API_KEY
  if (!apiKey) return []

  const res = await fetch(
    `https://api.themoviedb.org/3/search/${type}?api_key=${apiKey}&query=${encodeURIComponent(query)}&language=${lang}&region=${region}&page=1`,
    { next: { revalidate: 3600 } }
  )
  if (!res.ok) return []
  const data = await res.json()
  const items = (data.results ?? []).slice(0, 5)

  return items.map((item: Record<string, unknown>) => ({
    title: (item.title || item.name) as string,
    metadata: {
      poster_url: item.poster_path ? `https://image.tmdb.org/t/p/w200${item.poster_path}` : undefined,
      year: ((item.release_date || item.first_air_date || '') as string).slice(0, 4),
      description: item.overview as string | undefined,
      tmdb_id: item.id as number,
    } satisfies ItemMetadata,
  }))
}

// Apple Books via the iTunes Search API. Measured at 0.2-0.7s and consistently
// available, which is why it leads: keyless Google Books runs on a shared
// anonymous quota that is routinely exhausted (HTTP 429), and OpenLibrary's
// search.json has been observed taking anywhere from 5s to 70s for the same
// query. Both are kept behind it so obscure titles still resolve.
async function searchITunesBooks(query: string, country: string): Promise<SearchResult[]> {
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=ebook&limit=5&country=${country}`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) }
    )
    if (!res.ok) return []
    const data = await res.json()
    return (data.results ?? []).map((item: Record<string, unknown>) => ({
      title: item.trackName as string,
      metadata: {
        poster_url: (item.artworkUrl100 as string | undefined)?.replace('100x100bb', '300x300bb'),
        year: (item.releaseDate as string | undefined)?.slice(0, 4),
        author: item.artistName as string | undefined,
      },
    })).filter((r: SearchResult) => r.title)
  } catch {
    return []
  }
}

async function searchGoogleBooks(query: string): Promise<SearchResult[]> {
  try {
    const res = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=5&printType=books&fields=items(volumeInfo(title,authors,publishedDate,imageLinks))`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(3000) }
    )
    if (!res.ok) return []   // 429 when the shared anonymous quota is spent
    const data = await res.json()
    return ((data.items ?? []) as { volumeInfo: Record<string, unknown> }[]).map(({ volumeInfo: v }) => ({
      title: v.title as string,
      metadata: {
        poster_url: (v.imageLinks as { thumbnail?: string } | undefined)?.thumbnail
          ?.replace('http://', 'https://'),
        year: (v.publishedDate as string | undefined)?.slice(0, 4),
        author: (v.authors as string[] | undefined)?.[0],
      },
    })).filter(r => r.title)
  } catch {
    return []
  }
}

async function searchBooks(query: string, country: string): Promise<SearchResult[]> {
  // Raced, not chained: the old code paid Google's timeout before even starting
  // OpenLibrary, so a miss cost several seconds. Now the two fast sources run
  // together and the slow one is only reached when both come back empty.
  const [apple, google] = await Promise.all([
    searchITunesBooks(query, country),
    searchGoogleBooks(query),
  ])
  if (apple.length > 0) return apple
  if (google.length > 0) return google

  // Last resort. Capped tight: it is frequently slower than this and an empty
  // dropdown beats a form that looks frozen.
  try {
    const res = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=5&fields=title,author_name,first_publish_year,cover_i`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(3000) }
    )
    if (!res.ok) return []
    const data = await res.json()
    return (data.docs ?? []).slice(0, 5).map((item: Record<string, unknown>) => ({
      title: item.title as string,
      metadata: {
        poster_url: item.cover_i ? `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg` : undefined,
        year: item.first_publish_year as number | undefined,
        author: (item.author_name as string[] | undefined)?.[0],
      },
    }))
  } catch {
    return []
  }
}

const JUNK = /instrumental|karaoke|tribute|cover version|piano dreamers|originally performed/i
const isJunk = (title: string, artist: string) => JUNK.test(title) || JUNK.test(artist)
const musicKey = (artist: string, title: string) =>
  `${artist}::${title}`.toLowerCase().replace(/[^a-zа-я0-9:]/g, '')

async function searchITunesMusic(query: string, country: string): Promise<SearchResult[]> {
  // Songs + albums in parallel. `country` picks the storefront — regional
  // artists rank properly and links open the right store.
  const [songRes, albumRes] = await Promise.all([
    fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=6&lang=en_us&country=${country}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) }),
    fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=album&limit=4&lang=en_us&country=${country}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) }),
  ])

  const [songData, albumData] = await Promise.all([
    songRes.ok ? songRes.json() : { results: [] },
    albumRes.ok ? albumRes.json() : { results: [] },
  ])

  const artwork = (url: string | undefined) => url?.replace('100x100bb', '300x300bb')
  const seen = new Set<string>()
  const results: SearchResult[] = []

  // Albums first — better for "recommend me music" use case
  for (const item of (albumData.results ?? []) as Record<string, unknown>[]) {
    const artist = item.artistName as string
    const title = item.collectionName as string
    if (isJunk(title, artist)) continue
    const key = musicKey(artist, title)
    if (seen.has(key)) continue
    seen.add(key)
    results.push({
      title,
      metadata: {
        artist,
        year: (item.releaseDate as string | undefined)?.slice(0, 4),
        poster_url: artwork(item.artworkUrl100 as string | undefined),
        providers_link: item.collectionViewUrl as string | undefined,
      },
    })
    if (results.length >= 3) break
  }

  // Then individual songs
  for (const item of (songData.results ?? []) as Record<string, unknown>[]) {
    const artist = item.artistName as string
    const track = item.trackName as string
    if (isJunk(track, artist)) continue
    const key = musicKey(artist, track)
    if (seen.has(key)) continue
    seen.add(key)
    results.push({
      title: track,
      metadata: {
        artist,
        year: (item.releaseDate as string | undefined)?.slice(0, 4),
        poster_url: artwork(item.artworkUrl100 as string | undefined),
        description: item.collectionName as string | undefined,
        providers_link: item.trackViewUrl as string | undefined,
      },
    })
    if (results.length >= 5) break
  }

  return results
}

async function searchDeezer(query: string): Promise<SearchResult[]> {
  // Keyless, strong European catalogue — complements the iTunes storefront.
  try {
    const [albumRes, trackRes] = await Promise.all([
      fetch(`https://api.deezer.com/search/album?q=${encodeURIComponent(query)}&limit=4`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) }),
      fetch(`https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=6`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) }),
    ])
    const [albumData, trackData] = await Promise.all([
      albumRes.ok ? albumRes.json() : { data: [] },
      trackRes.ok ? trackRes.json() : { data: [] },
    ])

    const results: SearchResult[] = []
    type DzAlbum = { title: string; artist?: { name?: string }; cover_medium?: string; link?: string }
    type DzTrack = { title: string; artist?: { name?: string }; album?: { title?: string; cover_medium?: string }; link?: string }

    for (const a of ((albumData.data ?? []) as DzAlbum[]).slice(0, 3)) {
      const artist = a.artist?.name ?? ''
      if (isJunk(a.title, artist)) continue
      results.push({
        title: a.title,
        metadata: { artist: artist || undefined, poster_url: a.cover_medium, providers_link: a.link },
      })
    }
    for (const t of ((trackData.data ?? []) as DzTrack[]).slice(0, 4)) {
      const artist = t.artist?.name ?? ''
      if (isJunk(t.title, artist)) continue
      results.push({
        title: t.title,
        metadata: {
          artist: artist || undefined,
          poster_url: t.album?.cover_medium,
          description: t.album?.title,
          providers_link: t.link,
        },
      })
    }
    return results
  } catch {
    return []
  }
}

async function searchMusicBrainz(query: string): Promise<SearchResult[]> {
  // Last-resort fallback — MusicBrainz knows releases the stores don't carry.
  // Covers come from the Cover Art Archive; a quick HEAD filters out the many
  // release groups that have none (a 404 poster would render broken).
  try {
    const res = await fetch(
      `https://musicbrainz.org/ws/2/release-group/?query=${encodeURIComponent(query)}&fmt=json&limit=5`,
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(4000),
        headers: { 'User-Agent': 'Recommendly/1.0 (https://rcmndly.com)' },
      }
    )
    if (!res.ok) return []
    const data = await res.json()
    type MbRg = { id: string; title: string; 'artist-credit'?: { name: string }[]; 'first-release-date'?: string }
    const groups = ((data['release-groups'] ?? []) as MbRg[]).slice(0, 5)

    return await Promise.all(groups.map(async rg => {
      const coverUrl = `https://coverartarchive.org/release-group/${rg.id}/front-250`
      let hasCover = false
      try {
        const head = await fetch(coverUrl, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(2500) })
        hasCover = head.status === 200 || (head.status >= 300 && head.status < 400)
      } catch { /* no cover */ }
      return {
        title: rg.title,
        metadata: {
          artist: rg['artist-credit']?.[0]?.name,
          year: rg['first-release-date']?.slice(0, 4),
          poster_url: hasCover ? coverUrl : undefined,
          external_url: `https://musicbrainz.org/release-group/${rg.id}`,
        },
      }
    }))
  } catch {
    return []
  }
}

async function searchMusic(query: string, country: string): Promise<SearchResult[]> {
  // iTunes (store links, storefront-aware) + Deezer (keyless, strong EU
  // catalogue) in parallel; Deezer fills what the iTunes storefront misses.
  const [itunes, deezer] = await Promise.all([
    searchITunesMusic(query, country).catch(() => [] as SearchResult[]),
    searchDeezer(query),
  ])

  const results: SearchResult[] = [...itunes]
  const seen = new Set(itunes.map(r => musicKey(r.metadata.artist ?? '', r.title)))
  for (const d of deezer) {
    const key = musicKey(d.metadata.artist ?? '', d.title)
    if (seen.has(key)) continue
    seen.add(key)
    results.push(d)
    if (results.length >= 8) break
  }

  if (results.length > 0) return results
  return searchMusicBrainz(query)
}

const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, '')

async function searchGamesWikipedia(query: string): Promise<SearchResult[]> {
  // Wikipedia knows every famous game on every platform; pilicense=any unlocks box art.
  const res = await fetch(
    `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query + ' video game')}&gsrlimit=10&prop=pageimages%7Cdescription&piprop=thumbnail&pithumbsize=300&pilicense=any&format=json&formatversion=2&origin=*`,
    { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) }
  )
  if (!res.ok) return []
  const data = await res.json()
  const pages = ((data.query?.pages ?? []) as Record<string, unknown>[])
    .sort((a, b) => (a.index as number ?? 99) - (b.index as number ?? 99))

  const results: SearchResult[] = []
  const seen = new Set<string>()
  for (const page of pages) {
    const raw = page.title as string
    const desc = ((page.description as string | undefined) ?? '').toLowerCase()
    // Only actual game pages — skip characters, lists, collections, series meta-pages
    if (!/video game$|video game series$|racing video game|\d{4} video game/.test(desc) && !desc.endsWith(' game')) continue
    if (/^(list of|development of|characters of|music of|universe of)/i.test(raw)) continue
    if (/collections?$|compilation/i.test(raw) || /collection|compilation/.test(desc)) continue

    // "God of War (2018 video game)" → title "God of War", year 2018
    let title = raw
    let yearFromTitle: string | undefined
    const paren = raw.match(/^(.*?)\s*\(([^)]*game[^)]*)\)$/i)
    if (paren) {
      title = paren[1]
      yearFromTitle = paren[2].match(/\b(19|20)\d{2}\b/)?.[0]
    }
    const key = norm(title)
    if (seen.has(key)) continue
    seen.add(key)

    results.push({
      title,
      metadata: {
        poster_url: (page.thumbnail as { source?: string } | undefined)?.source,
        year: yearFromTitle ?? desc.match(/\b(19|20)\d{2}\b/)?.[0],
        external_url: `https://en.wikipedia.org/wiki/${encodeURIComponent(raw.replaceAll(' ', '_'))}`,
      },
    })
    if (results.length >= 5) break
  }
  return results
}

async function searchGamesSteam(query: string): Promise<SearchResult[]> {
  const res = await fetch(
    `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(query)}&cc=US&l=en`,
    { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) }
  )
  if (!res.ok) return []
  const data = await res.json()
  return ((data.items ?? []) as Record<string, unknown>[]).slice(0, 5).map(item => ({
    title: item.name as string,
    metadata: {
      // header.jpg is the full-size capsule art — much nicer than tiny_image
      poster_url: `https://cdn.cloudflare.steamstatic.com/steam/apps/${item.id}/header.jpg`,
      external_url: `https://store.steampowered.com/app/${item.id}`,
    },
  }))
}

async function searchGames(query: string): Promise<SearchResult[]> {
  // RAWG covers all platforms with rich data — grab a free key at rawg.io/apidocs.
  const rawgKey = process.env.RAWG_API_KEY
  if (rawgKey) {
    try {
      const res = await fetch(
        `https://api.rawg.io/api/games?key=${rawgKey}&search=${encodeURIComponent(query)}&page_size=6&search_precise=true`,
        { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) }
      )
      if (res.ok) {
        const data = await res.json()
        const items = (data.results ?? []) as Record<string, unknown>[]
        if (items.length > 0) {
          const short: Record<string, string> = {
            'PlayStation 5': 'PS5', 'PlayStation 4': 'PS4', 'Xbox Series S/X': 'Xbox', 'Xbox One': 'Xbox',
            'Nintendo Switch': 'Switch', 'macOS': 'Mac', 'iOS': 'iOS', 'Android': 'Android', 'PC': 'PC',
          }
          return items.slice(0, 5).map(item => {
            const platforms = [...new Set(
              ((item.platforms as { platform: { name: string } }[] | null) ?? [])
                .map(p => short[p.platform.name] ?? null)
                .filter((n): n is string => !!n)
            )].slice(0, 4)
            return {
              title: item.name as string,
              metadata: {
                poster_url: item.background_image as string | undefined,
                year: (item.released as string | undefined)?.slice(0, 4),
                genres: ((item.genres as { name: string }[] | null) ?? []).slice(0, 3).map(g => g.name),
                description: platforms.join(' · ') || undefined,
              },
            }
          })
        }
      }
    } catch { /* fall through to the keyless combo */ }
  }

  // Keyless combo: Wikipedia (famous titles on any platform, box art)
  // merged with Steam (PC store pages). Deduped by normalized title.
  const [wiki, steam] = await Promise.all([
    searchGamesWikipedia(query).catch(() => [] as SearchResult[]),
    searchGamesSteam(query).catch(() => [] as SearchResult[]),
  ])

  const results: SearchResult[] = [...wiki]
  const seen = new Set(wiki.map(r => norm(r.title)))
  for (const s of steam) {
    const key = norm(s.title)
    const existing = results.find(r => norm(r.title) === key)
    if (existing) {
      // Same game on both — keep the Wikipedia entry, add the Steam store link
      existing.metadata.external_url = s.metadata.external_url
      if (!existing.metadata.poster_url) existing.metadata.poster_url = s.metadata.poster_url
      continue
    }
    if (seen.has(key)) continue
    seen.add(key)
    results.push(s)
    if (results.length >= 6) break
  }
  return results.slice(0, 6)
}

async function searchPodcasts(query: string, country: string): Promise<SearchResult[]> {
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=podcast&entity=podcast&limit=5&lang=en_us&country=${country}`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) }
    )
    if (!res.ok) return []
    const data = await res.json()
    return ((data.results ?? []) as Record<string, unknown>[]).map(item => ({
      title: item.collectionName as string,
      metadata: {
        poster_url: (item.artworkUrl100 as string | undefined)?.replace('100x100bb', '300x300bb'),
        author: item.artistName as string | undefined,
        description: item.primaryGenreName as string | undefined,
        providers_link: item.collectionViewUrl as string | undefined,
      },
    }))
  } catch {
    return []
  }
}

// Rough country centroids — bias place search toward the list owner's home
// (people mostly recommend places near each other; distant hits still rank).
const COUNTRY_CENTER: Record<string, [number, number]> = {
  SK: [48.7, 19.5], CZ: [49.8, 15.5], AT: [47.6, 14.1], DE: [51.2, 10.4], PL: [52.1, 19.4],
  HU: [47.2, 19.5], GB: [54.0, -2.5], US: [39.8, -98.6], FR: [46.6, 2.5], IT: [42.8, 12.8],
  ES: [40.2, -3.6], NL: [52.2, 5.3], PT: [39.6, -8.0], CH: [46.8, 8.2], IE: [53.4, -8.0],
  DK: [56.0, 9.9], SE: [62.2, 15.0], NO: [61.2, 9.0], FI: [64.5, 26.0], BE: [50.6, 4.7],
  HR: [45.2, 16.4], SI: [46.1, 14.8], RO: [45.9, 25.0], BG: [42.7, 25.3], GR: [39.3, 22.9],
  UA: [49.0, 31.4], CA: [56.9, -98.3], AU: [-25.7, 134.4], JP: [36.5, 138.0], BR: [-10.8, -52.9],
}

async function searchPlaces(query: string, country: string): Promise<SearchResult[]> {
  const mapsLink = (name: string, locality: string) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${locality}`.trim())}`

  // Photon (komoot) — keyless, typo-tolerant, built for search-as-you-type.
  try {
    const center = COUNTRY_CENTER[country]
    const bias = center ? `&lat=${center[0]}&lon=${center[1]}` : ''
    const res = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=8&lang=en${bias}`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) }
    )
    if (res.ok) {
      const data = await res.json()
      const feats = ((data.features ?? []) as { properties: Record<string, string> }[])
        // Streets and bare buildings aren't recommendable places.
        // (Note: Photon marks POIs as type "house" — filter by osm_key instead.)
        .filter(f => f.properties.osm_key !== 'highway' && f.properties.osm_key !== 'building')
      if (feats.length > 0) {
        const seen = new Set<string>()
        const results: SearchResult[] = []
        for (const f of feats) {
          const p = f.properties
          const name = p.name
          if (!name) continue
          const locality = [p.city ?? p.state, p.country].filter(Boolean).join(', ')
          const kind = p.osm_value && p.osm_value !== 'yes'
            ? p.osm_value.replaceAll('_', ' ').replace(/^./, c => c.toUpperCase())
            : null
          const key = `${name}|${locality}`
          if (seen.has(key)) continue
          seen.add(key)
          results.push({
            title: name,
            metadata: {
              description: [kind, locality].filter(Boolean).join(' · ') || undefined,
              external_url: mapsLink(name, locality),
            },
          })
          if (results.length >= 5) break
        }
        if (results.length > 0) return results
      }
    }
  } catch { /* fall through to Nominatim */ }

  // Nominatim fallback — exact-match only, but better than nothing.
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=jsonv2&limit=5&addressdetails=1`,
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5000),
        headers: { 'User-Agent': 'Recommendly/1.0 (https://rcmndly.com)' },
      }
    )
    if (!res.ok) return []
    const data = (await res.json()) as Record<string, unknown>[]
    return data.map(item => {
      const addr = (item.address ?? {}) as Record<string, string>
      const name = (item.name as string) || (item.display_name as string).split(',')[0]
      const locality = [addr.city ?? addr.town ?? addr.village ?? addr.municipality, addr.country]
        .filter(Boolean).join(', ')
      return {
        title: name,
        metadata: {
          description: locality || undefined,
          external_url: mapsLink(name, locality),
        },
      }
    })
  } catch {
    return []
  }
}

export async function GET(request: NextRequest) {
  if (!rateLimit(`search:${getClientIp(request)}`, 30, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const q = request.nextUrl.searchParams.get('q') ?? ''
  const category = (request.nextUrl.searchParams.get('category') ?? 'movies') as Category
  const countryCode = request.nextUrl.searchParams.get('country') ?? 'US'

  if (q.length < 2) return NextResponse.json({ results: [] })

  const country = getCountry(countryCode)
  let results: SearchResult[] = []

  switch (category) {
    case 'movies': results = await searchTMDB(q, 'movie', country.tmdbRegion, country.tmdbLang); break
    case 'series': results = await searchTMDB(q, 'tv', country.tmdbRegion, country.tmdbLang); break
    case 'books': results = await searchBooks(q, country.code); break
    case 'music': results = await searchMusic(q, country.code); break
    case 'games': results = await searchGames(q); break
    case 'podcasts': results = await searchPodcasts(q, country.code); break
    case 'places': results = await searchPlaces(q, countryCode); break
  }

  return NextResponse.json({ results })
}
