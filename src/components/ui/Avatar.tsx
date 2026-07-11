import { generateAvatarDataUri } from '@/lib/avatar'

/**
 * User avatar. Shows the uploaded photo when available,
 * otherwise a unique generated Recommendly avatar (deterministic per username).
 *
 * Uses a plain <img> on purpose: photo previews are blob: URLs and generated
 * avatars are data: URIs — neither works with next/image optimization.
 */
export default function Avatar({
  src,
  seed,
  size = 28,
  className = '',
}: {
  src?: string | null
  seed: string
  size?: number
  className?: string
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src || generateAvatarDataUri(seed, size)}
      alt={seed}
      width={size}
      height={size}
      className={`w-full h-full object-cover ${className}`}
    />
  )
}
