'use client'
import { useEffect, useRef } from 'react'

// Subtle radial spotlight that follows the cursor (desktop only).
// Direct style mutation — no re-renders on pointermove.
export default function MouseGlow() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Skip on touch devices
    if (!window.matchMedia('(hover: hover)').matches) return

    let raf = 0
    function onMove(e: PointerEvent) {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        if (ref.current) {
          ref.current.style.background =
            `radial-gradient(600px circle at ${e.clientX}px ${e.clientY}px, rgba(59,130,246,0.07), transparent 70%)`
        }
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return <div ref={ref} className="fixed inset-0 z-0 pointer-events-none" aria-hidden />
}
