import { ImageResponse } from 'next/og'

export const size = { width: 64, height: 64 }
export const contentType = 'image/png'

// Favicon — the gradient "R" mark used across the app
export default function Icon() {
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
          borderRadius: 14,
          color: '#fff',
          fontSize: 40,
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
