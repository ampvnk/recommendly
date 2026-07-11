// Simple in-memory sliding-window rate limiter (per server instance).
// Good baseline protection for API routes without external dependencies.

const buckets = new Map<string, number[]>()

/** Returns true when the caller is within `limit` requests per `windowMs`. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const hits = (buckets.get(key) ?? []).filter(t => now - t < windowMs)
  if (hits.length >= limit) {
    buckets.set(key, hits)
    return false
  }
  hits.push(now)
  buckets.set(key, hits)

  // Opportunistic cleanup so the map doesn't grow forever
  if (buckets.size > 10_000) {
    for (const [k, v] of buckets) {
      if (v.every(t => now - t >= windowMs)) buckets.delete(k)
    }
  }
  return true
}

/**
 * Client IP for rate-limit keying.
 * Prefers headers a client cannot forge behind the platform edge
 * (Vercel injects x-vercel-forwarded-for and strips client-supplied copies).
 * The generic x-forwarded-for is a last resort and is spoofable on a bare
 * `next start` host, so real enforcement should also use a shared store.
 */
export function getClientIp(request: Request): string {
  const trusted =
    request.headers.get('x-vercel-forwarded-for') ||
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-real-ip')
  if (trusted) return trusted.split(',')[0].trim()
  const fwd = request.headers.get('x-forwarded-for')
  return fwd?.split(',')[0]?.trim() || 'unknown'
}
