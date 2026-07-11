// Optional AI moderation layer — the safety net for what a wordlist can't
// catch: creative misspellings, wildcard masking ("k***t"), and semantic
// abuse written with clean words.
//
// Uses OpenAI's moderation endpoint (model omni-moderation-latest), which is
// FREE of charge and multilingual (Slovak included) — it only needs an
// OpenAI account. Enable by adding OPENAI_API_KEY to .env.local; without the
// key this is a no-op and the wordlist remains the only gate.
//
// Server-side only (needs the secret key) — call it from API routes.

export async function aiFlagsText(text: string | null | undefined): Promise<boolean> {
  const key = process.env.OPENAI_API_KEY
  if (!key || !text?.trim()) return false
  try {
    const res = await fetch('https://api.openai.com/v1/moderations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: 'omni-moderation-latest', input: text.slice(0, 2000) }),
      // Submissions must stay snappy — a slow moderation call can't hold them hostage
      signal: AbortSignal.timeout(2000),
    })
    if (!res.ok) return false
    const data: {
      results?: Array<{
        categories?: Record<string, boolean>
        category_scores?: Record<string, number>
      }>
    } = await res.json()
    const r = data.results?.[0]
    if (!r) return false
    const c = r.categories ?? {}
    if (c['harassment'] || c['hate'] || c['sexual'] || c['harassment/threatening'] || c['hate/threatening']) return true
    // Stricter than the default booleans on the categories that matter here
    const s = r.category_scores ?? {}
    return (s['harassment'] ?? 0) > 0.5 || (s['hate'] ?? 0) > 0.4 || (s['sexual'] ?? 0) > 0.6
  } catch {
    return false // fail-open: an outage or timeout must not block submissions
  }
}
