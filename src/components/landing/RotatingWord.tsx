'use client'
import { useEffect, useState } from 'react'

/**
 * The hero's rotating line, from the original design.
 *
 * Solid brand ink, not the gradient it used to be: gradient text needs
 * background-clip and goes unreadable the moment it is small, which is the
 * same reason .text-brand stopped being a gradient. The manual keeps the
 * gradient for the primary CTA alone.
 *
 * A word that swaps itself every two seconds is motion, so it holds on the
 * first word for anyone who asked the system for less of it.
 */
export default function RotatingWord({
  words,
  intervalMs = 2200,
}: {
  words: string[]
  intervalMs?: number
}) {
  const [idx, setIdx] = useState(0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => {
      setLeaving(true)
      setTimeout(() => {
        setIdx(i => (i + 1) % words.length)
        setLeaving(false)
      }, 250)
    }, intervalMs)
    return () => clearInterval(t)
  }, [words.length, intervalMs])

  return (
    <span
      className="inline-block"
      style={{
        color: 'var(--brand-ink)',
        opacity: leaving ? 0 : 1,
        transform: leaving ? 'translateY(0.18em)' : 'translateY(0)',
        transition: 'opacity 0.25s ease, transform 0.25s ease',
      }}
    >
      {words[idx]}
    </span>
  )
}
