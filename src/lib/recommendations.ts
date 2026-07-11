import type { Recommendation } from '@/types'

// ── Duplicate detection: same title recommended by multiple people ──
export function recGroupKey(r: Recommendation): string {
  const m = r.item_metadata
  if (m?.tmdb_id) return `t:${m.tmdb_id}`
  const extra = (m?.author || m?.artist || '').toLowerCase().trim()
  return `s:${r.item_title.toLowerCase().trim()}|${extra}`
}

export interface RecGroup { primary: Recommendation; all: Recommendation[]; ids: string[] }

export function groupRecs(recs: Recommendation[]): RecGroup[] {
  const map = new Map<string, Recommendation[]>()
  for (const r of recs) {
    const k = recGroupKey(r)
    const arr = map.get(k)
    if (arr) arr.push(r); else map.set(k, [r])
  }
  return [...map.values()].map(all => ({
    // Prefer the copy carrying the owner's rating/note as the face of the group
    primary: all.find(r => r.rating || r.user_note) ?? all[0],
    all,
    ids: all.map(r => r.id),
  }))
}

export function joinNames(all: Recommendation[]): string | null {
  const names = [...new Set(all.map(r => r.recommender_name).filter(Boolean))] as string[]
  if (names.length === 0) return null
  if (names.length <= 2) return names.join(' & ')
  return `${names[0]}, ${names[1]} +${names.length - 2}`
}

