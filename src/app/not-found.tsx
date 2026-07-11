import Link from 'next/link'
import { ArrowLeft, Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 text-center overflow-hidden">

      {/* Background blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full blur-[150px]"
          style={{ background: 'rgba(37,99,235,0.22)' }} />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[140px]"
          style={{ background: 'rgba(124,58,237,0.15)' }} />
      </div>

      <div className="relative z-10 max-w-md">
        {/* Giant 404 */}
        <p className="font-black leading-none select-none text-brand"
          style={{ fontSize: 'clamp(7rem, 25vw, 12rem)' }}>
          404
        </p>

        <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-2 mb-3">
          Nothing to recommend here.
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed mb-8">
          This page doesn&apos;t exist — maybe the link is wrong,
          or the list was deleted.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/"
            className="flex items-center gap-2 px-6 py-3 text-white text-sm font-bold rounded-xl transition-all hover:-translate-y-0.5 shadow-[0_10px_30px_rgba(59,130,246,0.35)] bg-brand">
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>
          <Link href="/dashboard"
            className="frost flex items-center gap-2 px-6 py-3 text-slate-300 hover:text-white text-sm font-semibold rounded-xl transition-all hover:bg-white/10">
            <Compass className="w-4 h-4" /> My dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
