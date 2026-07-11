import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

// Apple touch icon — solid background (iOS rounds the corners itself).
// Outfit Black to match the in-app logo, same as icon.tsx.
export default async function AppleIcon() {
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
          background: 'linear-gradient(120deg, #2563eb, #7c3aed)',
          color: '#fff',
          fontSize: 110,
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
