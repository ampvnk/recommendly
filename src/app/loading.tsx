/**
 * Route-change fallback for pages whose shape we cannot know in advance.
 *
 * The manual's rule: a skeleton when the layout is fixed, a spinner when it is
 * not, and never both. Segments with a known layout ship their own skeleton
 * instead of falling through to this.
 */
export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-ui flex items-center justify-center text-white text-lg font-black animate-pulse bg-brand">
          R
        </div>
        <div className="w-20 h-1 rounded-full bg-sunken overflow-hidden">
          <div className="mnt-shimmer h-full w-1/2 rounded-full" style={{ background: 'var(--brand)' }} />
        </div>
      </div>
    </div>
  )
}
