export default function BetaBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`px-1.5 py-0.5 rounded-md bg-blue-500/15 border border-blue-400/30 text-blue-300 text-[9px] font-bold tracking-wider uppercase leading-none ${className}`}>
      Beta
    </span>
  )
}
