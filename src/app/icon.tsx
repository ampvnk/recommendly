import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const size = { width: 64, height: 64 }
export const contentType = 'image/png'

// Favicon — the gradient "R" mark used across the app.
// Rendered in Outfit Black so it matches the in-app logo exactly
// (satori's system-ui fallback used a different glyph).
export default async function Icon() {
  const outfitBlack = await readFile(join(process.cwd(), 'src/app/fonts/outfit-900.ttf'))
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(120deg, #4F46E5, #7C3AED)',
          borderRadius: 14,
          color: '#fff',
          fontSize: 40,
          fontWeight: 900,
          fontFamily: 'Outfit',
        }}
      >
        R
      </div>
    ),
    {
      ...size,
      fonts: [{ name: 'Outfit', data: outfitBlack, style: 'normal', weight: 900 }],
    }
  )
}
