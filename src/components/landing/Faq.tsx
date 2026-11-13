'use client'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FAQ_ITEMS as ITEMS } from '@/lib/faq'


export default function Faq() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <div className="flex flex-col border-t border-line">
      {ITEMS.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={i} className="border-b border-line">
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 py-4 text-left"
            >
              <span className="text-lg font-semibold text-ink">{item.q}</span>
              <ChevronDown className={cn('w-5 h-5 text-ink-3 flex-shrink-0 transition-transform duration-300', isOpen && 'rotate-180 text-ink')} />
            </button>
            <div
              className="grid transition-all duration-300 ease-out"
              style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
            >
              <div className="overflow-hidden">
                <p className="pb-5 text-base text-ink-2 leading-relaxed max-w-[60ch]">{item.a}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
