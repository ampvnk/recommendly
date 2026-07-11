'use client'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const ITEMS = [
  {
    q: 'Do my friends need an account?',
    a: 'No. They open your link, search for a title and hit send. That’s it — no sign-up, no app, nothing to install.',
  },
  {
    q: 'What can people recommend?',
    a: 'Movies, series, books, music, games, podcasts and places — with more on the way. Each recommendation arrives with the poster, year and where to stream, buy or find it in your country.',
  },
  {
    q: 'Who can see my recommendations?',
    a: 'Only you, by default. Each list has a switch — flip it to "Public recs" and the titles show up on your public profile too.',
  },
  {
    q: 'How much does it cost?',
    a: 'Nothing. Create lists, share links and collect as many recommendations as you want.',
  },
]

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <div className="flex flex-col gap-3">
      {ITEMS.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={i} className={cn('frost rounded-2xl overflow-hidden transition-colors', isOpen && 'bg-white/8')}>
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="text-sm font-bold text-white">{item.q}</span>
              <ChevronDown className={cn('w-4 h-4 text-slate-500 flex-shrink-0 transition-transform duration-300', isOpen && 'rotate-180 text-blue-400')} />
            </button>
            <div
              className="grid transition-all duration-300 ease-out"
              style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-4 text-sm text-slate-400 leading-relaxed">{item.a}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
