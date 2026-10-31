import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * Shared values for the link-preview images (opengraph-image.tsx).
 *
 * Satori cannot read CSS custom properties, so the light theme is spelled out
 * here once instead of at every call site. These are the :root values from
 * globals.css: the previews were still drawn in the old navy world after the
 * site moved to paper, which made the first thing a stranger saw of
 * Recommendly look like a different product.
 */
export const OG = {
  paper:  '#FBFAF8',
  surface:'#FFFFFF',
  line:   '#E6E4DF',
  ink:    '#1A1916',
  ink2:   '#57544D',
  ink3:   '#8E8A80',
  brandInk: '#4338CA',
  brand:  'linear-gradient(120deg, #4F46E5, #7C3AED)',
} as const

export const OG_CATEGORY: Record<string, { color: string; label: string }> = {
  movies:   { color: '#2B5CE0', label: 'Movies' },
  series:   { color: '#7250D8', label: 'Series' },
  books:    { color: '#B4700F', label: 'Books' },
  music:    { color: '#1E8E52', label: 'Music' },
  games:    { color: '#C93F36', label: 'Games' },
  podcasts: { color: '#0E8598', label: 'Podcasts' },
  places:   { color: '#BE3F82', label: 'Places' },
}

/** Outfit Black for the mark and headlines; Geist, next/og's own default,
 *  for everything else. Registering Outfit alone made it the fallback face,
 *  so every subline came out in Black. Geist is first so it is the default. */
export async function ogFonts() {
  const dir = join(process.cwd(), 'src/app/fonts')
  const [geist, outfit] = await Promise.all([
    readFile(join(dir, 'geist-400.ttf')),
    readFile(join(dir, 'outfit-900.ttf')),
  ])
  return [
    { name: 'Geist',  data: geist,  style: 'normal' as const, weight: 400 as const },
    { name: 'Outfit', data: outfit, style: 'normal' as const, weight: 900 as const },
  ]
}

/** A hex colour at an alpha. Satori cannot parse 8-digit hex inside a
 *  gradient, which drew the wash as a hard-edged box. */
export function ogTint(hex: string, alpha: number) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}

/** The mark, at the favicon's proportions: 21.875% corner, glyph at 0.625. */
export function OgMark({ size }: { size: number }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.21875,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: OG.brand, color: '#fff',
      fontFamily: 'Outfit', fontSize: size * 0.625, fontWeight: 900,
    }}>R</div>
  )
}
