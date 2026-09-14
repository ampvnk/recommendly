'use client'
import { useState } from 'react'
import { ChevronDown, Sparkles, BookMarked, Globe } from 'lucide-react'
import XIcon from '@/components/ui/XIcon'
import { InstagramIcon, TikTokIcon, GitHubIcon } from '@/components/ui/BrandIcons'
import Avatar from '@/components/ui/Avatar'
import { CATEGORY_META, CATEGORY_DONE } from '@/lib/categories'
import { scoreColor, formatScore } from '@/lib/score'
import { cn } from '@/lib/utils'
import type { Category, ItemMetadata } from '@/types'

export type TasteGroup = { cat: Category; genres: string[]; favorite: string | null }

/** Plain data across the server/client boundary — a component is a function
 *  and functions cannot be serialized into a Client Component's props, so the
 *  page sends a key and the icon is looked up here. */
export type SocialKey = 'x' | 'instagram' | 'tiktok' | 'github' | 'website'
export type SocialLink = { key: SocialKey; href: string; label: string }

const SOCIAL_ICON: Record<SocialKey, React.ElementType> = {
  x: XIcon, instagram: InstagramIcon, tiktok: TikTokIcon, github: GitHubIcon, website: Globe,
}
export type PublicLibraryItem = {
  id: string
  category: Category
  item_title: string
  item_metadata: ItemMetadata | null
  rating: number | null
  created_at: string
}

/**
 * Identity, and two things folded away behind it.
 *
 * Taste and the library are context, not the reason anyone opened the link —
 * that is the shelf cards below. Left expanded they pushed the actual ask off
 * a phone screen, so each is a chip here that unrolls in place.
 *
 * The open/close animation is a 0fr → 1fr grid row rather than max-height: it
 * animates to the content's real height, so a person with two genres and a
 * person with forty both get the same motion instead of a guessed cap.
 */
function Disclosure({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div
      className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
      style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      aria-hidden={!open}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  )
}

function Chip({ icon: Icon, label, count, open, onClick }: {
  icon: React.ElementType; label: string; count: number; open: boolean; onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      className={cn(
        'inline-flex items-center gap-1.5 h-8 pl-2.5 pr-2 rounded-ui border text-[13px] font-bold transition-colors',
        open
          ? 'bg-sunken border-line-firm text-ink'
          : 'bg-surface border-line-firm text-ink-2 hover:text-ink hover:bg-sunken'
      )}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
      <span className="text-ink-3 font-black tabular-nums">{count}</span>
      <ChevronDown className={cn('w-3.5 h-3.5 text-ink-3 transition-transform', open && 'rotate-180')} />
    </button>
  )
}

export default function ProfileHeader({
  displayName, username, avatarUrl, bio, stats, socials, taste, library,
}: {
  displayName: string
  username: string
  avatarUrl: string | null
  bio: string | null
  stats: { n: number; label: string }[]
  socials: SocialLink[]
  taste: TasteGroup[]
  library: PublicLibraryItem[]
}) {
  const [panel, setPanel] = useState<'taste' | 'library' | null>(null)
  const tasteCount = taste.reduce((n, g) => n + g.genres.length + (g.favorite ? 1 : 0), 0)

  return (
    <section className="frost-strong rounded-card p-5 sm:p-7 mb-8">
      <div className="flex items-center gap-4 sm:gap-5">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border border-line flex-shrink-0">
          <Avatar src={avatarUrl} seed={username} size={96} />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-ink leading-tight truncate">
            {displayName}
          </h1>
          <p className="text-ink-3 text-sm font-medium mt-0.5 truncate">@{username}</p>
          {socials.length > 0 && (
            <div className="flex items-center gap-1.5 mt-2.5">
              {socials.map(({ key, href, label }) => {
                const Icon = SOCIAL_ICON[key]
                return (
                  <a key={key} href={href} target="_blank" rel="noopener noreferrer"
                    title={label} aria-label={label}
                    className="w-8 h-8 rounded-ui bg-surface border border-line-firm flex items-center justify-center text-ink-2 transition-all hover:bg-sunken hover:text-ink hover:-translate-y-0.5">
                    <Icon className="w-4 h-4" />
                  </a>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {bio && <p className="text-ink-2 text-sm sm:text-[15px] mt-4 leading-relaxed text-pretty">{bio}</p>}

      {(tasteCount > 0 || library.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 mt-4">
          {tasteCount > 0 && (
            <Chip icon={Sparkles} label="Taste" count={tasteCount}
              open={panel === 'taste'}
              onClick={() => setPanel(p => (p === 'taste' ? null : 'taste'))} />
          )}
          {library.length > 0 && (
            <Chip icon={BookMarked} label="Library" count={library.length}
              open={panel === 'library'}
              onClick={() => setPanel(p => (p === 'library' ? null : 'library'))} />
          )}
        </div>
      )}

      {/* ── Taste, grouped by shelf ── */}
      {tasteCount > 0 && (
        <Disclosure open={panel === 'taste'}>
          <div className="mt-4 pt-4 border-t border-line flex flex-col gap-3.5">
            {taste.map(g => {
              const m = CATEGORY_META[g.cat]
              return (
                <div key={g.cat}>
                  <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest mb-2"
                    style={{ color: m.accent }}>
                    <m.Icon className="w-3.5 h-3.5" /> {m.label}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {g.genres.map(x => (
                      <span key={x}
                        className="inline-flex items-center h-7 px-2.5 rounded-ui border text-[12px] font-bold"
                        style={{
                          background: `color-mix(in srgb, ${m.accent} 12%, transparent)`,
                          borderColor: `color-mix(in srgb, ${m.accent} 32%, transparent)`,
                          color: m.accent,
                        }}>
                        {x}
                      </span>
                    ))}
                    {g.favorite && (
                      <span className="inline-flex items-center h-7 px-2.5 rounded-ui border border-line-firm bg-surface text-[12px] font-bold text-ink">
                        <span className="text-ink-3 font-black mr-1.5">★</span>{g.favorite}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </Disclosure>
      )}

      {/* ── Library ── */}
      {library.length > 0 && (
        <Disclosure open={panel === 'library'}>
          <div className="mt-4 pt-4 border-t border-line">
            <div className="rounded-ui border border-line overflow-hidden">
              {library.map((item, i) => {
                const m = CATEGORY_META[item.category]
                const meta = item.item_metadata
                const sub = [meta?.year, meta?.author || meta?.artist].filter(Boolean).join(' · ')
                return (
                  <div key={item.id}
                    className={cn('flex items-center gap-3 px-3 py-2.5 bg-surface', i && 'border-t border-line')}>
                    <span className="w-7 h-7 rounded-ui flex items-center justify-center flex-shrink-0"
                      style={{ background: `color-mix(in srgb, ${m.accent} 12%, transparent)` }}>
                      <m.Icon className="w-3.5 h-3.5" style={{ color: m.accent }} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-bold text-ink truncate">{item.item_title}</span>
                      <span className="block text-[11px] text-ink-3 truncate">
                        <span style={{ color: m.accent }} className="font-bold">{CATEGORY_DONE[item.category].done}</span>
                        {sub ? ` · ${sub}` : ''}
                      </span>
                    </span>
                    {item.rating !== null && item.rating !== undefined && (
                      <span className="flex-shrink-0 px-1.5 py-0.5 rounded-md border text-[11px] font-black tabular-nums"
                        style={{
                          background: `color-mix(in srgb, ${scoreColor(item.rating)} 14%, transparent)`,
                          borderColor: `color-mix(in srgb, ${scoreColor(item.rating)} 40%, transparent)`,
                          color: scoreColor(item.rating),
                        }}>
                        {formatScore(item.rating)}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </Disclosure>
      )}

      <div className="flex items-center gap-x-6 gap-y-3 flex-wrap mt-4 pt-4 border-t border-line">
        {stats.map(s => (
          <div key={s.label}>
            <p className="text-xl font-black text-ink leading-none">{s.n}</p>
            <p className="text-[10px] uppercase tracking-widest font-bold text-ink-3 mt-1">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
