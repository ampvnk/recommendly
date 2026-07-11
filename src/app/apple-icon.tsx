import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

// Apple touch icon — solid background (iOS rounds the corners itself)
export default function AppleIcon() {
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
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        R
      </div>
    ),
    size
  )
}
