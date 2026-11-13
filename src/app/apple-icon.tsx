import { ImageResponse } from 'next/og'
import { MARK_PATHS } from '@/components/ui/Logo'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

// Apple touch icon: full-bleed cobalt, since iOS rounds the corners itself.
// The tray and arrow keep the favicon's proportions inside the square.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#2944D6' }}>
        <svg width="180" height="180" viewBox="2 2 60 60">
          <path d={MARK_PATHS.tray} fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinejoin="round" />
          <path d={MARK_PATHS.arrow} fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    size
  )
}
