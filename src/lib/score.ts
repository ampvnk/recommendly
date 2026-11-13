/**
 * The 0.0–10.0 score scale.
 *
 * A plain module, deliberately: these are pure functions and the public
 * profile renders on the server. Living in a 'use client' file made every
 * export a client reference, and the server crashed the moment it met a
 * recommendation that actually had a score — which is why an unrated page
 * rendered fine and a rated one did not.
 */

/**
 * Red → amber → green, mixed from the state tokens rather than fixed hexes
 * so the ramp follows the theme. (It used to borrow category hues; under the
 * Návrh B palette Games is blue and Music purple, so it has its own now.) Two stages with the turn at 5: mixing red
 * straight into green passes through mud around the middle, where most scores
 * land.
 */
export function scoreColor(v: number): string {
  const t = Math.max(0, Math.min(10, Number(v) || 0))
  // Rounded: (7.4 - 5) / 5 * 100 is 47.99999999999999 in binary floating point,
  // and that lands in the server-rendered HTML as written.
  const pct = (n: number) => Math.round(n * 10) / 10
  return t <= 5
    ? `color-mix(in oklab, var(--warning) ${pct((t / 5) * 100)}%, var(--danger))`
    : `color-mix(in oklab, var(--success) ${pct(((t - 5) / 5) * 100)}%, var(--warning))`
}

/** Always one decimal: 7 is 7.0, so the numbers stay the same width. */
export function formatScore(v: number): string {
  return (Number(v) || 0).toFixed(1)
}

/** The slider track, sampled along the same ramp the thumb uses. */
export const SCORE_RAMP = `linear-gradient(to right, ${[0, 2.5, 5, 7.5, 10]
  .map(v => scoreColor(v))
  .join(', ')})`
