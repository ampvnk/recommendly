import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { MARK_PATHS } from '@/components/ui/Logo'

/**
 * Shared values for everything rendered as an image: link previews, the
 * brand kit, the app icon.
 *
 * Satori cannot read CSS custom properties, so the Návrh B palette is spelled
 * out here once instead of at every call site.
 */
export const OG = {
  paper:    '#F1F0EB',
  surface:  '#FAFAF7',
  line:     '#DCDBD4',
  ink:      '#15171A',
  ink2:     '#4F545C',
  ink3:     '#666B73',
  brand:    '#2944D6',
  brandWash:'#E4E8FF',
  night:    '#121315',
  nightSurface: '#1B1D21',
  nightLine:'#2C2F35',
  inkLight: '#F1F0EB',
  inkLight2:'#C3C6CC',
  inkLight3:'#8E939B',
  brandNight: '#8EA2FF',
} as const

export const OG_CATEGORY: Record<string, { color: string; label: string }> = {
  movies:   { color: '#E0533D', label: 'Movies' },
  series:   { color: '#E89A1E', label: 'Series' },
  books:    { color: '#2E9D6A', label: 'Books' },
  music:    { color: '#9B51E0', label: 'Music' },
  games:    { color: '#1E88C8', label: 'Games' },
  podcasts: { color: '#D64A93', label: 'Podcasts' },
  places:   { color: '#0E9C9C', label: 'Places' },
}

type FontSpec = { name: string; data: ArrayBuffer | Buffer; style: 'normal'; weight: 400 | 500 | 600 | 700 }

/**
 * The three faces of the manual, as TrueType.
 *
 * Satori reads TTF/OTF/WOFF but not WOFF2, which is all next/font keeps, so
 * the files are fetched from Google Fonts the way the next/og docs show.
 * Asking without a modern user agent is what makes the CSS point at .ttf.
 * Cached per instance; if the network is unavailable the image still renders
 * in the bundled fallback rather than failing.
 */
const cache = new Map<string, Promise<ArrayBuffer | null>>()
function googleFont(family: string, weight: number): Promise<ArrayBuffer | null> {
  const key = `${family}:${weight}`
  if (!cache.has(key)) {
    cache.set(key, (async () => {
      try {
        const css = await (await fetch(
          `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@${weight}&subset=latin,latin-ext`,
          { headers: { 'User-Agent': 'Mozilla/5.0' } }
        )).text()
        const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1]
        if (!url) return null
        return await (await fetch(url)).arrayBuffer()
      } catch {
        return null
      }
    })())
  }
  return cache.get(key)!
}

export async function ogFonts(): Promise<FontSpec[]> {
  const [inter, interSemi, display, mono] = await Promise.all([
    googleFont('Inter', 400),
    googleFont('Inter', 600),
    googleFont('Bricolage Grotesque', 700),
    googleFont('JetBrains Mono', 500),
  ])
  const fonts: FontSpec[] = []
  if (inter) fonts.push({ name: 'Inter', data: inter, style: 'normal', weight: 400 })
  if (interSemi) fonts.push({ name: 'Inter', data: interSemi, style: 'normal', weight: 600 })
  if (display) fonts.push({ name: 'Bricolage', data: display, style: 'normal', weight: 700 })
  if (mono) fonts.push({ name: 'Mono', data: mono, style: 'normal', weight: 500 })
  if (fonts.length === 0) {
    const geist = await readFile(join(process.cwd(), 'src/app/fonts/geist-400.ttf'))
    fonts.push({ name: 'Inter', data: geist, style: 'normal', weight: 400 })
  }
  return fonts
}

/** A hex colour at an alpha. Satori cannot parse 8-digit hex inside a
 *  gradient. */
export function ogTint(hex: string, alpha: number) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}

/** The mark: the inbox tray with an arrow, cobalt with white strokes. */
export function OgMark({ size, fill = OG.brand, stroke = '#FFFFFF' }: { size: number; fill?: string; stroke?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <rect x="2" y="2" width="60" height="60" rx="16" fill={fill} />
      <path d={MARK_PATHS.tray} fill="none" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
      <path d={MARK_PATHS.arrow} fill="none" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Mark and lowercase name, in the manual's proportions. */
export function OgWordmark({ size, color = OG.ink, fill, stroke }: { size: number; color?: string; fill?: string; stroke?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(size * 0.34) }}>
      <OgMark size={Math.round(size * 1.25)} fill={fill} stroke={stroke} />
      <div style={{ display: 'flex', fontFamily: 'Bricolage', fontWeight: 700, fontSize: size, letterSpacing: -size * 0.04, color, lineHeight: 1 }}>
        recommendly
      </div>
    </div>
  )
}
