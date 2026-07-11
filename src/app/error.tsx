'use client'
import { RefreshCw, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 text-center overflow-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full blur-[150px]"
          style={{ background: 'rgba(37,99,235,0.18)' }} />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[140px]"
          style={{ background: 'rgba(220,38,38,0.10)' }} />
      </div>

      <div className="relative z-10 max-w-md">
        <p className="font-black leading-none select-none text-brand"
          style={{ fontSize: 'clamp(5rem, 18vw, 9rem)' }}>
          Oops
        </p>
        <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-2 mb-3">
          Something went wrong.
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed mb-8">
          An unexpected error occurred. It&apos;s on us — try again,
          and if it keeps happening, come back in a bit.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button onClick={reset}
            className="flex items-center gap-2 px-6 py-3 text-white text-sm font-bold rounded-xl transition-all hover:-translate-y-0.5 shadow-[0_10px_30px_rgba(59,130,246,0.35)] bg-brand">
            <RefreshCw className="w-4 h-4" /> Try again
          </button>
          <Link href="/"
            className="frost flex items-center gap-2 px-6 py-3 text-slate-300 hover:text-white text-sm font-semibold rounded-xl transition-all hover:bg-white/10">
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}
