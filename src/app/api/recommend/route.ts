import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { rateLimit, getClientIp } from '@/lib/rate-limit'
import { safeHttpUrl } from '@/lib/utils'
import { containsProfanity, titleHasSlur, PROFANITY_MESSAGE } from '@/lib/profanity'
import { aiFlagsText } from '@/lib/profanity/moderation'
import type { ItemMetadata } from '@/types'

// Anonymous recommendation submissions go through this route so we can
// rate-limit them (RLS still enforces list visibility and field constraints).
// Whitelist metadata to known keys and scheme-check every URL field, so a
// crafted submission can't store a javascript: URL that later lands in an href.
function sanitizeMetadata(input: unknown): ItemMetadata | null {
  if (!input || typeof input !== 'object') return null
  const m = input as Record<string, unknown>
  const str = (v: unknown, max = 500) => (typeof v === 'string' ? v.slice(0, max) : undefined)
  const out: ItemMetadata = {}
  const posterUrl = safeHttpUrl(str(m.poster_url, 1000))
  if (posterUrl) out.poster_url = posterUrl
  const externalUrl = safeHttpUrl(str(m.external_url, 1000))
  if (externalUrl) out.external_url = externalUrl
  const providersLink = safeHttpUrl(str(m.providers_link, 1000))
  if (providersLink) out.providers_link = providersLink
  if (str(m.year)) out.year = str(m.year, 10)
  if (str(m.description)) out.description = str(m.description, 500)
  if (str(m.author)) out.author = str(m.author, 200)
  if (str(m.artist)) out.artist = str(m.artist, 200)
  if (typeof m.tmdb_id === 'number' && Number.isFinite(m.tmdb_id)) out.tmdb_id = m.tmdb_id
  if (Array.isArray(m.genres)) out.genres = m.genres.filter(g => typeof g === 'string').slice(0, 5) as string[]
  return Object.keys(out).length > 0 ? out : null
}

export async function POST(request: NextRequest) {
  if (!rateLimit(`recommend:${getClientIp(request)}`, 5, 60_000)) {
    return NextResponse.json(
      { error: 'Too many recommendations — try again in a minute.' },
      { status: 429 }
    )
  }

  let body: {
    list_id?: string
    item_title?: string
    item_metadata?: unknown
    recommender_name?: string
    recommender_note?: string
  }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const title = (body.item_title ?? '').trim()
  if (!body.list_id || !title) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }
  if (title.length > 300) {
    return NextResponse.json({ error: 'Title too long' }, { status: 400 })
  }

  // Abuse gate: notes/names take the full blocklist; titles only the severe
  // one, so real works with mild profanity in the name still go through.
  if (containsProfanity(body.recommender_name) || containsProfanity(body.recommender_note) || titleHasSlur(title)) {
    return NextResponse.json({ error: PROFANITY_MESSAGE }, { status: 400 })
  }
  // Second layer (only when OPENAI_API_KEY is set): free AI moderation catches
  // what the wordlist can't — masking, misspellings, clean-word abuse.
  const visibleText = [body.recommender_name, body.recommender_note].filter(Boolean).join('\n')
  if (await aiFlagsText(visibleText)) {
    return NextResponse.json({ error: PROFANITY_MESSAGE }, { status: 400 })
  }

  const supabase = await createClient()

  // Identity comes from the session, never from the request body — that's what
  // makes the link on the owner's dashboard trustworthy. Anonymous submitters
  // simply get null (RLS enforces the same rule at the DB level).
  const { data: { user } } = await supabase.auth.getUser()

  const row = {
    list_id: body.list_id,
    item_title: title,
    item_metadata: sanitizeMetadata(body.item_metadata),
    recommender_name: body.recommender_name?.trim().slice(0, 80) || null,
    recommender_note: body.recommender_note?.trim().slice(0, 500) || null,
    status: 'new',
  }

  let { error } = await supabase.from('recommendations').insert({
    ...row,
    recommender_id: user?.id ?? null,
  })

  // Migration 022 not applied yet → save it the old way rather than losing
  // someone's recommendation over a missing column. PostgREST reports an
  // unknown column as PGRST204 (schema cache), Postgres itself as 42703.
  if (error?.code === 'PGRST204' || error?.code === '42703') {
    const retry = await supabase.from('recommendations').insert(row)
    error = retry.error
  }

  if (error) {
    return NextResponse.json({ error: 'Could not save recommendation' }, { status: 400 })
  }
  return NextResponse.json({ ok: true })
}
