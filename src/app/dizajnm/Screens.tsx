'use client'
import {
  Film, BookOpen, Tv, Circle, Copy, Share2, Pencil, Eye, ExternalLink, Search,
  Heart, Plus, Trophy, Settings, LogOut, Send, User, Camera, Sparkles, Link2,
  Bell, Mail, Lock, ShieldAlert, ArrowRight, BookMarked
} from 'lucide-react'

/**
 * Full-screen layouts in the proposed system.
 *
 * Rendered rather than pictured, so they re-tint with the theme toggle and
 * stay honest: if a combination does not work, it shows here instead of in a
 * flattened mockup.
 */

type Hue = (key: string) => string

function Frame({ label, note, children }: { label: string; note: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <div className="flex items-baseline gap-2.5 mb-1">
        <h3 className="text-base font-black" style={{ color: 'var(--ink)' }}>{label}</h3>
      </div>
      <p className="text-[13px] mb-3 max-w-2xl leading-relaxed" style={{ color: 'var(--ink-2)' }}>{note}</p>
      <div className="rounded-[var(--radius-lg)] overflow-hidden"
        style={{ border: '1px solid var(--line)', background: 'var(--paper)', boxShadow: 'var(--shadow)' }}>
        {children}
      </div>
    </div>
  )
}

/** Shared top bar, so every screen shows the same chrome.
 *  `menu` draws the account dropdown open, to show where it lives. */
function Nav({ signedIn = true, menu = false }: { signedIn?: boolean; menu?: boolean }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 relative"
      style={{ borderBottom: '1px solid var(--line)', background: 'var(--surface)', zIndex: menu ? 5 : undefined }}>
      <span className="flex items-center gap-2">
        <span className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-[11px] font-black"
          style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>R</span>
        <span className="text-[13px] font-bold" style={{ color: 'var(--ink)' }}>Recommendly</span>
      </span>
      {signedIn ? (
        <span className="flex items-center gap-2 relative">
          <span className="text-[12px] font-bold px-2.5 py-1 rounded-lg"
            style={{ background: 'var(--sunken)', color: 'var(--ink-2)' }}>Dashboard</span>
          <span className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-black"
            style={{
              background: 'linear-gradient(120deg,#4F46E5,#7C3AED)',
              boxShadow: menu ? '0 0 0 3px var(--brand-wash)' : undefined,
            }}>A</span>

          {menu && (
            <span className="absolute right-0 top-full mt-2 w-52 rounded-[var(--radius)] overflow-hidden"
              style={{ background: 'var(--surface)', border: '1px solid var(--line-firm)', boxShadow: 'var(--shadow-lift)' }}>
              <span className="flex items-center gap-2 px-3 py-2.5" style={{ borderBottom: '1px solid var(--line)' }}>
                <span className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-black flex-shrink-0"
                  style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>A</span>
                <span className="min-w-0">
                  <span className="block text-[12px] font-bold truncate" style={{ color: 'var(--ink)' }}>ampvnk</span>
                  <span className="block text-[10px] truncate" style={{ color: 'var(--ink-3)' }}>@ampvnk</span>
                </span>
              </span>
              {[[User, 'My public profile'], [Settings, 'Settings']].map(([I, t]) => {
                const Icon = I as React.ElementType
                return (
                  <span key={t as string} className="flex items-center gap-2.5 px-3 py-2 text-[12px] font-semibold"
                    style={{ color: 'var(--ink-2)' }}>
                    <Icon className="w-3.5 h-3.5" /> {t as string}
                  </span>
                )
              })}
              <span className="flex items-center gap-2.5 px-3 py-2 text-[12px] font-semibold"
                style={{ color: 'var(--ink-2)', borderTop: '1px solid var(--line)' }}>
                <LogOut className="w-3.5 h-3.5" /> Sign out
              </span>
            </span>
          )}
        </span>
      ) : (
        <span className="flex items-center gap-2">
          <span className="text-[12px] font-semibold" style={{ color: 'var(--ink-2)' }}>Sign in</span>
          <span className="text-[12px] font-bold text-white px-2.5 py-1 rounded-lg"
            style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>Get started</span>
        </span>
      )}
    </div>
  )
}

export default function Screens({ hue }: { dark: boolean; hue: Hue }) {
  const blue = hue('movies')
  const amber = hue('books')
  const red = hue('games')

  return (
    <>
      {/* ── Landing ── */}
      <Frame label="Landing page"
        note="Built from scratch, not trimmed from the current one. That page argues across seven sections and closes with an FAQ; this one makes a single claim, proves it with one picture, and asks for the username twice. Everything that is not the claim, the proof or the ask was cut.">
        <Nav signedIn={false} />

        {/* 1 — The claim, and the ask. Nothing else above the fold. */}
        <div className="px-6 py-12 text-center" style={{ background: 'var(--paper)' }}>
          <h1 className="text-[34px] leading-[1.08] font-black tracking-tighter mx-auto max-w-xl text-balance"
            style={{ color: 'var(--ink)' }}>
            Your friends&rsquo; best recommendations are buried in your chats.
          </h1>
          <p className="text-[15px] mt-4 mx-auto max-w-md leading-relaxed" style={{ color: 'var(--ink-2)' }}>
            Recommendly gives you one link that collects them instead.
          </p>
          <div className="mt-7 mx-auto max-w-sm flex gap-2">
            <span className="flex-1 h-11 rounded-[var(--radius)] flex items-center px-3 text-[13px]"
              style={{ background: 'var(--surface)', border: '1px solid var(--line-firm)' }}>
              <span style={{ color: 'var(--ink-3)' }}>rcmndly.com/u/</span>
              <span className="font-bold" style={{ color: 'var(--ink)' }}>yourname</span>
            </span>
            <span className="h-11 px-5 rounded-[var(--radius)] flex items-center text-[13px] font-bold text-white flex-shrink-0"
              style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>Claim it</span>
          </div>
          <p className="text-[11px] mt-3" style={{ color: 'var(--ink-3)' }}>Free. Your friends never need an account.</p>
        </div>

        {/* 2 — One picture instead of a paragraph. */}
        <div className="px-6 py-10" style={{ background: 'var(--sunken)', borderTop: '1px solid var(--line)' }}>
          <div className="grid sm:grid-cols-[1fr_auto_1fr] gap-5 items-center max-w-2xl mx-auto">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest mb-2.5" style={{ color: 'var(--ink-3)' }}>Today</div>
              <div className="flex flex-col gap-1.5">
                {['watch severance!!', 'that book i told u about', 'the place from yesterday 🍕', 'ok but seriously watch it'].map((t, i) => (
                  <span key={t} className="text-[11px] px-2.5 py-1.5 rounded-xl self-start"
                    style={{
                      background: 'var(--surface)', border: '1px solid var(--line)', color: 'var(--ink-3)',
                      marginLeft: i % 2 ? 18 : 0, opacity: 1 - i * 0.18,
                    }}>{t}</span>
                ))}
              </div>
            </div>

            <ArrowRight className="w-5 h-5 mx-auto hidden sm:block" style={{ color: 'var(--ink-3)' }} />

            <div>
              <div className="text-[10px] font-black uppercase tracking-widest mb-2.5" style={{ color: blue }}>With one link</div>
              <div className="rounded-[var(--radius)] overflow-hidden"
                style={{ background: 'var(--surface)', border: '1px solid var(--line)', boxShadow: 'var(--shadow)' }}>
                {[['Severance', 'from Anna', Tv, hue('series')],
                  ['Atomic Habits', 'from Lucy', BookOpen, amber],
                  ['Dune: Part Two', 'from Mark', Film, blue]].map(([t, f, I, c], i) => {
                  const Icon = I as React.ElementType
                  return (
                    <span key={t as string} className="flex items-center gap-2.5 px-3 py-2"
                      style={i ? { borderTop: '1px solid var(--line)' } : undefined}>
                      <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: `${c as string}1a` }}>
                        <Icon className="w-3.5 h-3.5" style={{ color: c as string }} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[12px] font-bold truncate" style={{ color: 'var(--ink)' }}>{t as string}</span>
                        <span className="block text-[10px]" style={{ color: 'var(--ink-3)' }}>{f as string}</span>
                      </span>
                    </span>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 3 — Three beats on one line, not three cards. */}
        <div className="px-6 py-9" style={{ background: 'var(--paper)', borderTop: '1px solid var(--line)' }}>
          <div className="grid sm:grid-cols-3 gap-5 max-w-2xl mx-auto">
            {[['Claim your link', 'Pick a username. That is the whole setup.'],
              ['Drop it anywhere', 'Bio, group chat, a reply to “any tips?”'],
              ['Watch them land', 'With a poster and a note about why.']].map(([t, d], i) => (
              <div key={t}>
                <span className="text-[11px] font-black" style={{ color: blue }}>{String(i + 1).padStart(2, '0')}</span>
                <div className="text-[13px] font-black mt-1" style={{ color: 'var(--ink)' }}>{t}</div>
                <p className="text-[12px] mt-0.5 leading-relaxed" style={{ color: 'var(--ink-2)' }}>{d}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 4 — Ask again, then stop. */}
        <div className="px-6 py-10 text-center" style={{ background: 'var(--surface)', borderTop: '1px solid var(--line)' }}>
          <div className="text-xl font-black tracking-tight" style={{ color: 'var(--ink)' }}>
            Take your name before someone else does.
          </div>
          <div className="mt-5 mx-auto max-w-sm flex gap-2">
            <span className="flex-1 h-11 rounded-[var(--radius)] flex items-center px-3 text-[13px]"
              style={{ background: 'var(--paper)', border: '1px solid var(--line-firm)', color: 'var(--ink-3)' }}>
              rcmndly.com/u/yourname
            </span>
            <span className="h-11 px-5 rounded-[var(--radius)] flex items-center text-[13px] font-bold text-white flex-shrink-0"
              style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>Claim it</span>
          </div>
        </div>
      </Frame>

      {/* ── Dashboard ── */}
      <Frame label="Dashboard"
        note="One primary action, and it is the only gradient on the page. Account actions sit under the avatar — shown open here — which keeps the card about the inbox rather than about the account. The five list actions drop to a single quiet row; the current build gives them five competing colours and no ranking.">
        <Nav menu />
        <div className="p-4 flex flex-col gap-3">
          {/* Greeting card */}
          <div className="rounded-[var(--radius)] p-4 flex items-start justify-between gap-4 flex-wrap"
            style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
            <div>
              <div className="text-xl font-black tracking-tight" style={{ color: 'var(--ink)' }}>Hey, ampvnk</div>
              <div className="text-[13px] mt-0.5" style={{ color: 'var(--ink-2)' }}>
                12 recommendations
                <span className="ml-2 text-[11px] font-black px-1.5 py-0.5 rounded-md"
                  style={{ background: `${blue}1f`, color: blue }}>3 new</span>
              </div>
              <div className="inline-flex items-center gap-1.5 mt-2.5 px-2.5 py-1 rounded-lg text-[11px]"
                style={{ background: 'var(--sunken)', color: 'var(--ink-2)' }}>
                <User className="w-3 h-3" /> rcmndly.com/u/<strong style={{ color: 'var(--ink)' }}>ampvnk</strong>
              </div>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[[Trophy, '6/108']].map(([I, t], i) => {
                const Icon = I as React.ElementType
                return (
                  <span key={i} className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-[12px] font-bold"
                    style={{ background: 'var(--surface)', border: '1px solid var(--line-firm)', color: 'var(--ink-2)' }}>
                    <Icon className="w-3.5 h-3.5" /> {t as string}
                  </span>
                )
              })}
              <span className="flex items-center gap-1.5 h-8 px-3 rounded-lg text-[12px] font-bold text-white"
                style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>
                <Plus className="w-3.5 h-3.5" /> New list <span style={{ opacity: .7 }}>1/2</span>
              </span>
            </div>
          </div>

          {/* Shelf tabs */}
          <div className="flex gap-2">
            <span className="flex items-center gap-1.5 h-8 px-3 rounded-lg text-[12px] font-bold"
              style={{ background: 'var(--surface)', border: '1px solid var(--line-firm)', color: 'var(--ink-2)' }}>
              <BookMarked className="w-3.5 h-3.5" /> My library
            </span>
            <span className="flex items-center gap-1.5 h-8 px-3 rounded-lg text-[12px] font-bold"
              style={{ background: `${blue}1a`, border: `1px solid ${blue}4d`, color: blue }}>
              <Film className="w-3.5 h-3.5" /> Friday horror
              <span className="text-[10px] font-black px-1.5 rounded" style={{ background: `${blue}29` }}>3</span>
            </span>
          </div>

          {/* List panel */}
          <div className="rounded-[var(--radius)] p-4"
            style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
            <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
              <span className="flex items-center gap-2">
                <span className="text-base font-black" style={{ color: 'var(--ink)' }}>Friday horror</span>
                <span className="text-[10px] font-black px-1.5 py-0.5 rounded"
                  style={{ background: `${blue}1f`, color: blue }}>Movies</span>
              </span>
              <span className="flex items-center gap-1.5 flex-wrap">
                {[[Pencil, 'Edit'], [Eye, 'Recs private'], [Share2, 'Story'], [Copy, 'Copy link'], [ExternalLink, 'Preview']].map(([I, t], i) => {
                  const Icon = I as React.ElementType
                  return (
                    <span key={i} className="flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-bold"
                      style={{ background: 'var(--surface)', border: '1px solid var(--line-firm)', color: 'var(--ink-2)' }}>
                      <Icon className="w-3 h-3" /> {t as string}
                    </span>
                  )
                })}
              </span>
            </div>

            <div className="relative mb-3">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-3)' }} />
              <div className="h-9 rounded-lg flex items-center pl-9 text-[12px]"
                style={{ background: 'var(--sunken)', border: '1px solid var(--line)', color: 'var(--ink-3)' }}>
                Search by title, author, name…
              </div>
            </div>

            <div className="flex items-center gap-2 mb-2.5">
              <span className="w-1 h-4 rounded-full" style={{ background: blue }} />
              <span className="text-[13px] font-black" style={{ color: 'var(--ink)' }}>New</span>
              <span className="text-[10px] font-black px-1.5 rounded" style={{ background: `${blue}1f`, color: blue }}>2</span>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {[['Dune: Part Two', '2024', 4], ['Arrival', '2016', 0]].map(([t, y, r]) => (
                <div key={t as string} className="rounded-[var(--radius)] overflow-hidden"
                  style={{ border: '1px solid var(--line)', background: 'var(--surface)' }}>
                  <div className="p-3 flex gap-3">
                    <span className="w-11 h-16 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `${blue}1a`, border: `1px solid ${blue}33` }}>
                      <Film className="w-4 h-4" style={{ color: blue }} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-black leading-tight" style={{ color: 'var(--ink)' }}>{t as string}</div>
                      <div className="text-[11px] mt-0.5" style={{ color: 'var(--ink-3)' }}>{y as string}</div>
                      <div className="flex gap-0.5 mt-1.5">
                        {[1, 2, 3, 4, 5].map(i => (
                          <Heart key={i} className="w-3 h-3"
                            style={i <= (r as number) ? { color: red, fill: red } : { color: 'var(--line-firm)' }} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mx-3 mb-3 rounded-lg px-2.5 py-2 text-[11px] italic"
                    style={{ background: 'var(--sunken)', color: 'var(--ink-2)' }}>
                    Musíš to vidieť.
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-2"
                    style={{ borderTop: '1px solid var(--line)', background: 'var(--paper)' }}>
                    <span className="flex items-center gap-1 h-6 px-2 rounded-md text-[10px] font-bold"
                      style={{ background: 'var(--surface)', border: '1px solid var(--line-firm)', color: 'var(--ink-2)' }}>
                      <Circle className="w-3 h-3" /> Watched it
                    </span>
                    <span className="text-[10px] ml-auto" style={{ color: 'var(--ink-3)' }}>from Lucia</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Frame>

      {/* ── Share page ── */}
      <Frame label="Recommendation page"
        note="The one screen a stranger sees. It stays a single fold on a phone, and the owner's face carries the ask — the numbered steps make the whole job visible before they start, so nobody wonders how long this will take.">
        <Nav signedIn={false} />
        <div className="p-5 grid sm:grid-cols-[0.85fr_1.15fr] gap-6 items-center" style={{ background: 'var(--paper)' }}>
          <div>
            <div className="w-16 h-16 rounded-full mb-3 flex items-center justify-center text-white text-xl font-black"
              style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)', border: '3px solid var(--surface)', boxShadow: 'var(--shadow)' }}>A</div>
            <div className="text-2xl font-black leading-tight tracking-tight" style={{ color: 'var(--ink)' }}>
              Recommend<br />something to{' '}
              <span style={{ color: blue }}>ampvnk</span>
            </div>
            <div className="inline-flex items-center gap-2 mt-3 px-2.5 py-1.5 rounded-lg"
              style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
              <Film className="w-4 h-4" style={{ color: blue }} />
              <span>
                <span className="block text-[9px] font-black uppercase tracking-widest" style={{ color: 'var(--ink-3)' }}>Movies list</span>
                <span className="block text-[12px] font-bold" style={{ color: 'var(--ink)' }}>Friday horror</span>
              </span>
            </div>
          </div>

          <div className="rounded-[var(--radius-lg)] p-4"
            style={{ background: 'var(--surface)', border: '1px solid var(--line)', boxShadow: 'var(--shadow)' }}>
            {[['1', 'Pick a movie', 'Start typing a movie…'],
              ['2', "Who's it from?", 'Your name, so they know who to thank'],
              ['3', 'Why this one?', "A line about why they'll love it"]].map(([n, t, ph]) => (
              <div key={n} className="mb-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black"
                    style={{ background: `${blue}1f`, color: blue }}>{n}</span>
                  <span className="text-[13px] font-bold" style={{ color: 'var(--ink)' }}>{t}</span>
                </div>
                <div className="h-9 rounded-lg flex items-center px-3 text-[12px]"
                  style={{ background: 'var(--paper)', border: '1px solid var(--line-firm)', color: 'var(--ink-3)' }}>{ph}</div>
              </div>
            ))}
            <div className="h-10 rounded-lg flex items-center justify-center gap-2 text-[13px] font-bold text-white"
              style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>
              <Send className="w-4 h-4" /> Send to ampvnk
            </div>
          </div>
        </div>
      </Frame>

      {/* ── Public profile ── */}
      <Frame label="Public profile"
        note="A link-in-bio page, so it is judged in two seconds. Two columns of list cards rather than three, because most people will only ever have two shelves — a third column would leave a hole.">
        <Nav signedIn={false} />
        <div className="p-5 flex flex-col gap-4" style={{ background: 'var(--paper)' }}>
          <div className="rounded-[var(--radius-lg)] p-5 flex items-center gap-4 flex-wrap"
            style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
            <div className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-black flex-shrink-0"
              style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>A</div>
            <div className="min-w-0">
              <div className="text-2xl font-black tracking-tight" style={{ color: 'var(--ink)' }}>ampvnk</div>
              <div className="text-[13px]" style={{ color: 'var(--ink-3)' }}>@ampvnk</div>
              <div className="text-[13px] mt-1.5" style={{ color: 'var(--ink-2)' }}>Proste nebuď lenivý a odporúč niečo!!</div>
              <div className="flex gap-5 mt-3">
                {[['2', 'LISTS'], ['5', 'PICKS'], ['21', 'BADGES']].map(([n, l]) => (
                  <span key={l}>
                    <span className="block text-lg font-black leading-none" style={{ color: 'var(--ink)' }}>{n}</span>
                    <span className="block text-[9px] font-black tracking-widest mt-0.5" style={{ color: 'var(--ink-3)' }}>{l}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="text-[13px] font-black" style={{ color: 'var(--ink)' }}>Recommend ampvnk something</div>
          <div className="grid sm:grid-cols-2 gap-3">
            {[['Friday horror', 'Send ampvnk a movie tip', Film, blue],
              ['Books', 'Send ampvnk a book tip', BookOpen, amber]].map(([t, d, I, c]) => {
              const Icon = I as React.ElementType
              return (
                <div key={t as string} className="rounded-[var(--radius)] p-3.5 flex items-center gap-3"
                  style={{ background: 'var(--surface)', border: `1px solid ${c as string}33` }}>
                  <span className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${c as string}1a`, border: `1px solid ${c as string}3d` }}>
                    <Icon className="w-5 h-5" style={{ color: c as string }} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[14px] font-black" style={{ color: 'var(--ink)' }}>{t as string}</span>
                    <span className="block text-[12px]" style={{ color: 'var(--ink-2)' }}>{d as string}</span>
                    <span className="block text-[10px] font-black mt-0.5" style={{ color: c as string }}>Add yours</span>
                  </span>
                  <ArrowRight className="w-4 h-4 flex-shrink-0" style={{ color: c as string }} />
                </div>
              )
            })}
          </div>
        </div>
      </Frame>

      {/* ── Settings ── */}
      <Frame label="Settings"
        note="A sidebar of sections rather than one long scroll, so a person can see everything the account can do. Delete account is the only red thing on the page and sits last."
      >
        <Nav />
        <div className="p-4 grid sm:grid-cols-[0.8fr_1.2fr] gap-3" style={{ background: 'var(--paper)' }}>
          <div className="rounded-[var(--radius)] overflow-hidden"
            style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
            {[[User, 'Personal info', 'Name, username, country, bio', true],
              [Camera, 'Profile photo', 'Upload or remove your photo', false],
              [Sparkles, 'Taste', 'Genres & favorites', false],
              [Link2, 'Social links', 'X, Instagram, TikTok…', false],
              [Bell, 'Notifications', 'Daily digest', false],
              [Mail, 'Email', 'Change your email', false],
              [Lock, 'Password', 'Change your password', false],
              [ShieldAlert, 'Delete account', 'Permanently remove everything', false]].map(([I, t, d, on], i) => {
              const Icon = I as React.ElementType
              const danger = t === 'Delete account'
              return (
                <div key={t as string} className="flex items-center gap-2.5 px-3 py-2.5"
                  style={{
                    borderTop: i ? '1px solid var(--line)' : undefined,
                    background: on ? 'var(--sunken)' : undefined,
                  }}>
                  <Icon className="w-4 h-4 flex-shrink-0" style={{ color: danger ? red : 'var(--ink-3)' }} />
                  <span className="min-w-0">
                    <span className="block text-[12px] font-bold" style={{ color: danger ? red : 'var(--ink)' }}>{t as string}</span>
                    <span className="block text-[10px] truncate" style={{ color: 'var(--ink-3)' }}>{d as string}</span>
                  </span>
                </div>
              )
            })}
          </div>

          <div className="rounded-[var(--radius)] p-4"
            style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
            <div className="text-[13px] font-black mb-3" style={{ color: 'var(--ink)' }}>Personal info</div>
            {['Display name', 'Username', 'Country'].map(l => (
              <div key={l} className="mb-2.5">
                <div className="text-[11px] font-semibold mb-1" style={{ color: 'var(--ink-2)' }}>{l}</div>
                <div className="h-9 rounded-lg" style={{ background: 'var(--paper)', border: '1px solid var(--line-firm)' }} />
              </div>
            ))}
            <div className="rounded-lg p-3 flex items-start gap-2.5 mt-3"
              style={{ background: 'var(--sunken)', border: '1px solid var(--line)' }}>
              <Eye className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--ink-3)' }} />
              <span>
                <span className="block text-[12px] font-bold" style={{ color: 'var(--ink)' }}>Show my profile in search engines</span>
                <span className="block text-[11px] mt-0.5 leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                  Turn off to keep it reachable only by the link you share.
                </span>
              </span>
            </div>
            <div className="flex justify-end mt-3">
              <span className="h-9 px-4 rounded-lg flex items-center text-[12px] font-bold text-white"
                style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>Save changes</span>
            </div>
          </div>
        </div>
      </Frame>
    </>
  )
}
