export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg font-black animate-pulse bg-brand">
          R
        </div>
        <div className="w-24 h-1 rounded-full bg-white/8 overflow-hidden">
          <div className="h-full w-1/2 rounded-full animate-marquee"
            style={{ background: 'linear-gradient(90deg, #2563eb, #7c3aed)', animationDuration: '1.2s' }} />
        </div>
      </div>
    </div>
  )
}
