// Dashboard skeleton — mirrors the real layout so the swap feels seamless
export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[#04071a] flex flex-col">
      {/* Navbar placeholder */}
      <div className="flex justify-center pt-4 pb-2 px-4">
        <div className="h-10 w-72 rounded-full bg-white/5 border border-white/10 animate-pulse" />
      </div>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 flex flex-col gap-6">
        {/* Greeting */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-2">
            <div className="h-8 w-56 rounded-lg bg-white/8 animate-pulse" />
            <div className="h-4 w-40 rounded-lg bg-white/5 animate-pulse" />
          </div>
          <div className="h-9 w-28 rounded-xl bg-white/8 animate-pulse" />
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {[0, 1, 2].map(i => (
            <div key={i} className="h-9 w-32 rounded-full bg-white/5 border border-white/8 animate-pulse"
              style={{ animationDelay: `${i * 120}ms` }} />
          ))}
        </div>

        {/* Panel */}
        <div className="frost-strong rounded-3xl p-6 flex flex-col gap-4">
          <div className="h-6 w-44 rounded-lg bg-white/8 animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[0, 1, 2, 3].map(i => (
              <div key={i} className="h-14 rounded-xl bg-white/5 animate-pulse" style={{ animationDelay: `${i * 100}ms` }} />
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2].map(i => (
              <div key={i} className="h-48 rounded-2xl bg-white/4 border border-white/8 animate-pulse"
                style={{ animationDelay: `${i * 150}ms` }} />
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
