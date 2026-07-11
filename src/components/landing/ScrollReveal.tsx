'use client'
import { useEffect, useRef, type ReactNode } from 'react'

export default function ScrollReveal({
  children,
  className = 'reveal',
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Safety net: if the observer never fires (edge cases / unsupported), reveal anyway.
    const fallback = setTimeout(() => el.classList.add('visible'), 1200)

    const reveal = () => {
      el.style.transitionDelay = `${delay}ms`
      el.classList.add('visible')
      clearTimeout(fallback)
    }

    // Already in (or above) the viewport on mount → reveal immediately.
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight) {
      reveal()
      return () => clearTimeout(fallback)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          reveal()
          observer.unobserve(el)
        }
      },
      // Trigger as soon as a sliver enters, slightly before the bottom edge.
      { threshold: 0, rootMargin: '0px 0px -10% 0px' }
    )
    observer.observe(el)
    return () => { observer.disconnect(); clearTimeout(fallback) }
  }, [delay])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
