import { Download, Link2, MousePointerClick } from 'lucide-react'
import ScrollReveal from './ScrollReveal'

// Static replica of the story image generated in the dashboard,
// framed as a phone with Instagram story UI hints.
function PhoneMock() {
  return (
    <div className="relative w-[200px] sm:w-[270px] mx-auto">
      {/* Glow behind phone */}
      <div className="absolute inset-0 scale-90 rounded-[3rem] blur-3xl -z-10"
        style={{ background: 'rgba(59,130,246,0.25)' }} />

      {/* iPhone frame */}
      <div className="relative rounded-[3rem] border-[3px] border-[#3a3d45] bg-black p-[7px] shadow-2xl shadow-black/70"
        style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.7), inset 0 0 2px rgba(255,255,255,0.3)' }}>

        {/* Side buttons */}
        <div className="absolute -left-[5px] top-[90px] w-[3px] h-7 rounded-l-md bg-[#2a2d33]" />
        <div className="absolute -left-[5px] top-[125px] w-[3px] h-11 rounded-l-md bg-[#2a2d33]" />
        <div className="absolute -left-[5px] top-[172px] w-[3px] h-11 rounded-l-md bg-[#2a2d33]" />
        <div className="absolute -right-[5px] top-[130px] w-[3px] h-16 rounded-r-md bg-[#2a2d33]" />

        <div className="relative rounded-[2.55rem] overflow-hidden bg-[#04071a] aspect-[9/19.2]">

          {/* Dynamic Island */}
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-[88px] h-[26px] rounded-full bg-black z-20 flex items-center justify-end pr-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#0d0f14] ring-1 ring-[#1d2026]" />
          </div>

          {/* Story background blobs */}
          <div className="absolute -top-[15%] -left-[20%] w-[80%] h-[45%] rounded-full blur-[50px]"
            style={{ background: 'rgba(29,78,216,0.5)' }} />
          <div className="absolute bottom-[-15%] right-[-20%] w-[85%] h-[50%] rounded-full blur-[55px]"
            style={{ background: 'rgba(124,58,237,0.45)' }} />

          {/* IG story chrome (below the island) */}
          <div className="absolute top-11 left-3 right-3 flex gap-1">
            <div className="flex-1 h-0.5 rounded-full bg-white/70" />
            <div className="flex-1 h-0.5 rounded-full bg-white/25" />
          </div>
          <div className="absolute top-[52px] left-3 flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full border border-white/30 bg-brand" />
            <span className="text-[8px] text-white/80 font-semibold">your story</span>
            <span className="text-[8px] text-white/40">now</span>
          </div>

          {/* Story content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
            {/* Logo */}
            <div className="flex items-center gap-1.5 mb-5">
              <span className="w-4 h-4 rounded-[4px] flex items-center justify-center text-white text-[8px] font-black bg-brand">R</span>
              <span className="text-[10px] font-extrabold text-white">Recommendly</span>
            </div>

            {/* Category chip */}
            <span className="px-2.5 py-0.5 rounded-full border border-blue-400/40 bg-white/8 text-blue-300 text-[8px] font-semibold mb-3">
              Movies
            </span>

            <p className="text-[9px] text-slate-400 mb-0.5">Recommend me</p>
            <p className="text-white font-black text-lg leading-tight mb-1.5">Weekend<br />movies</p>
            <p className="text-[8px] text-slate-400 italic mb-5">"Horror only, surprise me!"</p>

            {/* Link sticker placeholder */}
            <div className="w-[80%] border-2 border-dashed border-white/30 rounded-xl py-2.5 mb-4">
              <p className="text-[8px] text-white/50 font-semibold">↑ place your link sticker here</p>
            </div>

            <p className="text-[7px] text-slate-500">no sign-up needed</p>
          </div>

          {/* Home indicator */}
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[35%] h-1 rounded-full bg-white/40 z-20" />
        </div>
      </div>

      {/* Floating link sticker */}
      <div className="absolute top-[55%] -right-7 px-2.5 py-1.5 rounded-lg bg-white shadow-xl rotate-6 animate-float">
        <span className="text-[9px] font-bold text-blue-600 flex items-center gap-1">
          <Link2 className="w-2.5 h-2.5" /> rcmndly.com
        </span>
      </div>
    </div>
  )
}

export default function StoryShowcase() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14 items-center max-w-4xl mx-auto">

      {/* Copy */}
      <ScrollReveal className="reveal-wow-left text-center md:text-left order-2 md:order-1">
        <p className="inline-block mb-3 px-1.5 text-xs font-black uppercase tracking-[0.2em] text-pink-100"
          style={{ background: 'linear-gradient(to top, rgba(236,72,153,0.55) 0%, rgba(236,72,153,0.55) 52%, transparent 52%)' }}>Made for Instagram</p>
        <h2 className="font-black text-white tracking-tight mb-4" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)' }}>
          One tap.<br />
          Story-ready.
        </h2>
        <p className="text-slate-400 leading-relaxed mb-7 max-w-sm mx-auto md:mx-0">
          Every list comes with a designed story image, generated in your dashboard
          and sized for Instagram. Post it, drop your link sticker in the marked spot,
          and recommendations start rolling in.
        </p>

        <div className="flex flex-col gap-3 max-w-xs mx-auto md:mx-0">
          {[
            { icon: Download,          text: 'Download the story image from your dashboard' },
            { icon: MousePointerClick, text: 'Add it to your story + paste the link sticker' },
            { icon: Link2,             text: 'Friends tap, recommend, done. No account' },
          ].map(({ icon: Icon, text }, i) => (
            <div key={i} className="frost flex items-center gap-3 px-4 py-2.5 rounded-xl text-left">
              <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 text-[10px] font-black text-white bg-brand">{i + 1}</span>
              <Icon className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <p className="text-xs text-slate-300 leading-snug">{text}</p>
            </div>
          ))}
        </div>
      </ScrollReveal>

      {/* Phone */}
      <ScrollReveal className="reveal-wow-right order-1 md:order-2" delay={120}>
        <PhoneMock />
      </ScrollReveal>
    </div>
  )
}
