/**
 * Dashboard skeleton.
 *
 * The shape here is known, so it is a skeleton and not a spinner: every block
 * stands where the real element lands, which is what stops the swap from
 * looking like a second page load. It has to be kept in step with
 * DashboardView — a skeleton that disagrees with the layout it precedes is
 * worse than none.
 */
export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-paper flex flex-col">
      {/* Nav bar, matching SiteNav's 56px */}
      <div className="h-14 border-b border-line bg-surface" />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 flex flex-col gap-6">
        {/* Greeting card */}
        <div className="frost-strong rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-2.5">
            <div className="h-8 w-56 rounded-lg bg-sunken animate-pulse" />
            <div className="h-4 w-40 rounded bg-sunken animate-pulse" />
            <div className="h-8 w-44 rounded-xl bg-sunken animate-pulse mt-1" />
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-24 rounded-full bg-sunken animate-pulse" />
            <div className="h-9 w-28 rounded-full bg-sunken animate-pulse" style={{ animationDelay: '120ms' }} />
          </div>
        </div>

        {/* List tabs */}
        <div className="flex gap-2">
          {[0, 1, 2].map(i => (
            <div key={i} className="h-11 w-32 rounded-2xl bg-sunken border border-line animate-pulse"
              style={{ animationDelay: `${i * 120}ms` }} />
          ))}
        </div>

        {/* Panel: title row, then the search row, then the cards */}
        <div className="frost-strong rounded-3xl p-4 sm:p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="h-6 w-44 rounded-lg bg-sunken animate-pulse" />
            <div className="flex gap-2">
              {[0, 1, 2].map(i => (
                <div key={i} className="h-9 w-20 rounded-xl bg-sunken animate-pulse"
                  style={{ animationDelay: `${i * 90}ms` }} />
              ))}
            </div>
          </div>
          <div className="h-9 rounded-full bg-sunken animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2].map(i => (
              <div key={i} className="h-48 rounded-2xl bg-sunken border border-line animate-pulse"
                style={{ animationDelay: `${i * 150}ms` }} />
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
