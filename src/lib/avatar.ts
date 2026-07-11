// Deterministic, on-brand generated avatars.
// Each username always gets the same avatar — no external service needed.

// Brand-friendly gradient palettes (start, end, accent for shapes)
const PALETTES = [
  ['#2563eb', '#7c3aed', '#93c5fd'], // blue → violet (brand)
  ['#1d4ed8', '#0ea5e9', '#bae6fd'], // deep blue → sky
  ['#7c3aed', '#db2777', '#f5d0fe'], // violet → pink
  ['#0891b2', '#2563eb', '#a5f3fc'], // cyan → blue
  ['#4f46e5', '#9333ea', '#c7d2fe'], // indigo → purple
  ['#ea580c', '#db2777', '#fed7aa'], // orange → pink
  ['#16a34a', '#0d9488', '#bbf7d0'], // green → teal
  ['#9333ea', '#2563eb', '#e9d5ff'], // purple → blue
]

// Simple deterministic string hash
function hash(str: string): number {
  let h = 5381
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) + h + str.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

/**
 * Generates a unique SVG avatar for a username.
 * Layout: brand gradient + 2 translucent floating shapes + bold initial.
 */
export function generateAvatarSvg(seedStr: string, size = 80): string {
  const seed = hash(seedStr.toLowerCase())
  const [from, to, accent] = PALETTES[seed % PALETTES.length]
  const angle = (seed >> 3) % 360
  const initial = (seedStr[0] ?? '?').toUpperCase()

  // Shape positions derived from hash (kept off-center for variety)
  const cx1 = 15 + ((seed >> 5) % 30)
  const cy1 = 10 + ((seed >> 7) % 25)
  const r1  = 18 + ((seed >> 9) % 14)
  const cx2 = 55 + ((seed >> 11) % 35)
  const cy2 = 60 + ((seed >> 13) % 30)
  const r2  = 22 + ((seed >> 15) % 16)
  const rot = (seed >> 4) % 90

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="g" gradientTransform="rotate(${angle} 0.5 0.5)">
      <stop offset="0%" stop-color="${from}"/>
      <stop offset="100%" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="100" height="100" fill="url(#g)"/>
  <circle cx="${cx1}" cy="${cy1}" r="${r1}" fill="${accent}" opacity="0.35"/>
  <rect x="${cx2 - r2}" y="${cy2 - r2}" width="${r2 * 2}" height="${r2 * 2}" rx="${r2 / 2}"
    fill="#ffffff" opacity="0.14" transform="rotate(${rot} ${cx2} ${cy2})"/>
  <text x="50" y="50" dy="0.36em" text-anchor="middle"
    font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="800"
    fill="#ffffff" opacity="0.95">${initial}</text>
</svg>`
}

/** Same avatar as a data URI — usable directly in <img src>. */
export function generateAvatarDataUri(seedStr: string, size = 80): string {
  return `data:image/svg+xml,${encodeURIComponent(generateAvatarSvg(seedStr, size))}`
}
