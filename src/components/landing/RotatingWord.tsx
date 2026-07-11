'use client'
import { useEffect, useState } from 'react'

const GRADIENT = {
  background: 'linear-gradient(120deg, #60a5fa, #a78bfa)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
} as const

export default function RotatingWord({ words, intervalMs = 2200 }: { words: string[]; intervalMs?: number }) {
  const [idx, setIdx] = useState(0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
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
      className="inline-block transition-all duration-250"
      style={{
        ...GRADIENT,
        opacity: leaving ? 0 : 1,
        transform: leaving ? 'translateY(0.18em)' : 'translateY(0)',
        transition: 'opacity 0.25s ease, transform 0.25s ease',
      }}
    >
      {words[idx]}
    </span>
  )
}
