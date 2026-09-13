'use client'
import {
  Compass, RefreshCw, UserX, MessageSquarePlus, Send, X, Wrench,
  Rocket, MailWarning, Film, Tv, Music, BookOpen, PenLine, Inbox, ArrowRight,
} from 'lucide-react'

/**
 * States: loading, dead ends, feedback, onboarding, email.
 *
 * These are the screens nobody designs and everybody meets. Each block below
 * says what the state is for, because that is what decides the layout.
 */

type Hue = (key: string) => string

function Block({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="mb-7">
      <div className="text-[13px] font-black mb-1" style={{ color: 'var(--ink)' }}>{title}</div>
      <p className="text-[12px] mb-3 max-w-2xl leading-relaxed" style={{ color: 'var(--ink-2)' }}>{note}</p>
      {children}
    </div>
  )
}

function Screen({ children, h = 200 }: { children: React.ReactNode; h?: number }) {
  return (
    <div className="rounded-[var(--radius)] overflow-hidden flex items-center justify-center p-5"
      style={{ background: 'var(--paper)', border: '1px solid var(--line)', minHeight: h }}>
      {children}
    </div>
  )
}

/** A dead end always has: what happened, what to do, and a way out. */
function DeadEnd({ Icon, title, body, action, tone }: {
  Icon: React.ElementType; title: string; body: string; action: string; tone?: string
}) {
  return (
    <Screen>
      <div className="text-center max-w-xs">
        <span className="w-11 h-11 rounded-xl flex items-center justify-center mx-auto mb-3"
          style={{ background: tone ? `${tone}1a` : 'var(--sunken)', border: `1px solid ${tone ? `${tone}3d` : 'var(--line)'}` }}>
          <Icon className="w-5 h-5" style={{ color: tone ?? 'var(--ink-3)' }} />
        </span>
        <div className="text-[15px] font-black" style={{ color: 'var(--ink)' }}>{title}</div>
        <p className="text-[12px] mt-1.5 leading-relaxed" style={{ color: 'var(--ink-2)' }}>{body}</p>
        <span className="inline-flex items-center gap-1.5 mt-4 h-9 px-4 rounded-[var(--radius)] text-[12px] font-bold text-white"
          style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>
          {action} <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </Screen>
  )
}

export default function States({ hue }: { dark: boolean; hue: Hue }) {
  const blue = hue('movies')
  const red = hue('games')
  const amber = hue('books')

  return (
    <>
      {/* ── Loading ── */}
      <Block title="Loading"
        note="Two kinds, and the rule is simple: a skeleton when the shape of what is coming is known, a spinner when it is not. Never both, and never a spinner on a page whose layout is fixed — it throws away information the person could already be reading.">
        <div className="grid sm:grid-cols-2 gap-3">
          <Screen>
            <div className="flex flex-col items-center gap-3">
              <span className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-black"
                style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>R</span>
              <span className="w-20 h-1 rounded-full overflow-hidden" style={{ background: 'var(--sunken)' }}>
                <span className="block h-full w-1/2 rounded-full" style={{ background: blue }} />
              </span>
              <span className="text-[11px]" style={{ color: 'var(--ink-3)' }}>Route change · shape unknown</span>
            </div>
          </Screen>
          <Screen>
            <div className="w-full flex flex-col gap-2">
              <span className="h-8 rounded-lg w-1/2" style={{ background: 'var(--sunken)' }} />
              <span className="h-4 rounded w-1/3" style={{ background: 'var(--sunken)' }} />
              <div className="grid grid-cols-2 gap-2 mt-1">
                {[0, 1].map(i => (
                  <span key={i} className="h-16 rounded-lg" style={{ background: 'var(--sunken)' }} />
                ))}
              </div>
              <span className="text-[11px] mt-1" style={{ color: 'var(--ink-3)' }}>Dashboard · shape known</span>
            </div>
          </Screen>
        </div>
      </Block>

      {/* ── Dead ends ── */}
      <Block title="Dead ends"
        note="Five of them exist today. Each says what happened, what it means, and offers exactly one way onward — a dead end with no button is where people leave.">
        <div className="grid sm:grid-cols-2 gap-3">
          <DeadEnd Icon={Compass} title="This page doesn’t exist"
            body="Maybe the link is wrong, or the page moved."
            action="Back to home" />
          <DeadEnd Icon={UserX} tone={blue} title="Nobody has taken @sss yet"
            body="Either it’s a typo, or the name is still free."
            action="Claim @sss" />
          <DeadEnd Icon={RefreshCw} tone={red} title="Something went wrong"
            body="It’s on us. Try again, and tell us if it keeps happening."
            action="Try again" />
          <DeadEnd Icon={MailWarning} tone={amber} title="This link has expired"
            body="Confirmation links work once and time out. Ask for a fresh one."
            action="Send a new link" />
        </div>
        <div className="grid sm:grid-cols-2 gap-3 mt-3">
          <Screen h={140}>
            <div className="text-center">
              <Wrench className="w-5 h-5 mx-auto mb-2" style={{ color: amber }} />
              <div className="text-[13px] font-black" style={{ color: 'var(--ink)' }}>Back within the hour</div>
              <p className="text-[11px] mt-1" style={{ color: 'var(--ink-2)' }}>Maintenance · served as 503 so crawlers back off</p>
            </div>
          </Screen>
          <Screen h={140}>
            <div className="text-center">
              <Rocket className="w-5 h-5 mx-auto mb-2" style={{ color: hue('series') }} />
              <div className="text-[13px] font-black" style={{ color: 'var(--ink)' }}>Coming soon</div>
              <p className="text-[11px] mt-1" style={{ color: 'var(--ink-2)' }}>Pre-launch · served as 200, noindex</p>
            </div>
          </Screen>
        </div>
      </Block>

      {/* ── Feedback ── */}
      <Block title="Feedback"
        note="A floating button is a permanent tenant of the corner, so it earns its place by staying small until used. The modal asks for the least it can: a type, a message, and an optional email — the page it was sent from is captured automatically.">
        <div className="grid sm:grid-cols-2 gap-3">
          <Screen>
            <div className="w-full h-full relative" style={{ minHeight: 150 }}>
              <span className="absolute bottom-0 right-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-[12px] font-bold text-white"
                style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)', boxShadow: 'var(--shadow-lift)' }}>
                <MessageSquarePlus className="w-4 h-4" /> Feedback
              </span>
            </div>
          </Screen>
          <div className="rounded-[var(--radius)] p-4"
            style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="text-[13px] font-black" style={{ color: 'var(--ink)' }}>Tell us what you think</div>
                <div className="text-[11px] mt-0.5" style={{ color: 'var(--ink-2)' }}>Found a bug or have an idea? We&rsquo;re in beta.</div>
              </div>
              <X className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--ink-3)' }} />
            </div>
            <div className="flex gap-1.5 mb-2.5">
              {[['Bug', red], ['Idea', blue], ['Other', null]].map(([t, c], i) => (
                <span key={t as string} className="h-7 px-2.5 rounded-lg text-[11px] font-bold flex items-center"
                  style={i === 0
                    ? { background: `${c as string}1a`, border: `1px solid ${c as string}4d`, color: c as string }
                    : { background: 'var(--surface)', border: '1px solid var(--line-firm)', color: 'var(--ink-2)' }}>
                  {t as string}
                </span>
              ))}
            </div>
            <div className="h-16 rounded-lg mb-2 px-2.5 py-2 text-[11px]"
              style={{ background: 'var(--paper)', border: '1px solid var(--line-firm)', color: 'var(--ink-3)' }}>
              What happened, or what would help?
            </div>
            <div className="h-8 rounded-lg mb-3 px-2.5 flex items-center text-[11px]"
              style={{ background: 'var(--paper)', border: '1px solid var(--line-firm)', color: 'var(--ink-3)' }}>
              Email · optional, only if you want a reply
            </div>
            <div className="h-9 rounded-lg flex items-center justify-center gap-1.5 text-[12px] font-bold text-white"
              style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>
              <Send className="w-3.5 h-3.5" /> Send
            </div>
          </div>
        </div>
      </Block>

      {/* ── Onboarding ── */}
      <Block title="Onboarding, straight after sign-up"
        note="Six steps, every one skippable. The progress bar is the promise: a person can see the end before they start. The last step is not a question but the first real action, so onboarding finishes with something to share rather than a congratulation.">
        <div className="rounded-[var(--radius)] overflow-hidden"
          style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
          <div className="flex gap-1 p-4 pb-0">
            {[0, 1, 2, 3, 4, 5].map(i => (
              <span key={i} className="flex-1 h-1 rounded-full"
                style={{ background: i <= 1 ? blue : 'var(--sunken)' }} />
            ))}
          </div>
          <div className="p-5 text-center">
            <span className="w-11 h-11 rounded-xl flex items-center justify-center mx-auto mb-3"
              style={{ background: `${blue}1a`, border: `1px solid ${blue}3d` }}>
              <Tv className="w-5 h-5" style={{ color: blue }} />
            </span>
            <div className="text-lg font-black tracking-tight" style={{ color: 'var(--ink)' }}>What do you binge?</div>
            <p className="text-[12px] mt-1" style={{ color: 'var(--ink-2)' }}>Pick your favorite series genres</p>
            <div className="flex flex-wrap justify-center gap-1.5 mt-4">
              {['Drama', 'Comedy', 'Crime', 'Sci-Fi', 'Thriller', 'Mystery'].map((g, i) => (
                <span key={g} className="h-7 px-3 rounded-lg text-[11px] font-bold flex items-center"
                  style={i < 2
                    ? { background: `${blue}1a`, border: `1px solid ${blue}4d`, color: blue }
                    : { background: 'var(--surface)', border: '1px solid var(--line-firm)', color: 'var(--ink-2)' }}>
                  {g}
                </span>
              ))}
            </div>
            <div className="flex items-center justify-between mt-5">
              <span className="text-[11px]" style={{ color: 'var(--ink-3)' }}>Skip for now</span>
              <span className="h-9 px-4 rounded-[var(--radius)] flex items-center gap-1.5 text-[12px] font-bold text-white"
                style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>
                Continue <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
          <div className="flex gap-2 px-5 py-3 overflow-x-auto" style={{ borderTop: '1px solid var(--line)', background: 'var(--paper)' }}>
            {[[Film, 'Movies'], [Tv, 'Series'], [Music, 'Music'], [BookOpen, 'Books'], [PenLine, 'Bio'], [Inbox, 'First list']].map(([I, t], i) => {
              const Icon = I as React.ElementType
              return (
                <span key={t as string} className="flex items-center gap-1 text-[10px] font-bold whitespace-nowrap"
                  style={{ color: i <= 1 ? blue : 'var(--ink-3)' }}>
                  <Icon className="w-3 h-3" /> {t as string}
                </span>
              )
            })}
          </div>
        </div>
      </Block>

      {/* ── Email ── */}
      <Block title="Email"
        note="The digest is the only thing the product sends on its own, and it arrives in an inbox we do not control. It is built light on purpose: dark-mode email is unreliable across clients, and several rewrite colours in ways that turn a dark template into an unreadable one.">
        <div className="grid sm:grid-cols-[1.2fr_0.8fr] gap-3">
          <div className="rounded-[var(--radius)] overflow-hidden"
            style={{ background: '#FFFFFF', border: '1px solid var(--line)' }}>
            <div className="px-4 py-2.5 text-[11px]" style={{ background: '#F3F2EF', borderBottom: '1px solid #E6E4DF', color: '#57544D' }}>
              <div><strong style={{ color: '#1A1916' }}>Recommendly</strong> &lt;noreply@rcmndly.com&gt;</div>
              <div className="mt-0.5">🎬 Mark sent you a recommendation</div>
            </div>
            <div className="p-4">
              <div className="text-[13px] font-black" style={{ color: '#1A1916' }}>Mark sent you one today.</div>
              <div className="rounded-lg p-3 mt-3 flex gap-2.5" style={{ background: '#F3F2EF' }}>
                <span className="w-9 h-12 rounded flex items-center justify-center flex-shrink-0"
                  style={{ background: `${blue}1a` }}>
                  <Film className="w-4 h-4" style={{ color: blue }} />
                </span>
                <span>
                  <span className="block text-[12px] font-bold" style={{ color: '#1A1916' }}>Dune: Part Two</span>
                  <span className="block text-[11px] italic mt-0.5" style={{ color: '#57544D' }}>“Watch it in IMAX!”</span>
                </span>
              </div>
              <div className="h-8 rounded-lg mt-3 flex items-center justify-center text-[11px] font-bold text-white"
                style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>
                Open your inbox
              </div>
              <div className="text-[10px] mt-3 pt-2.5" style={{ borderTop: '1px solid #E6E4DF', color: '#8E8A80' }}>
                Turn off these emails · Notification settings
              </div>
            </div>
          </div>

          <div className="dm-card p-4">
            <p className="text-[11px] font-black uppercase tracking-widest mb-2.5" style={{ color: 'var(--ink-3)' }}>Rules</p>
            {[
              'One email a day at most, and none on quiet days.',
              'The subject carries the whole message, so it works unopened.',
              'Unsubscribe in the footer of every send, one click, no login.',
              'Light only. Assume the client will ignore your CSS.',
            ].map(t => (
              <p key={t} className="text-[12px] leading-relaxed mb-2" style={{ color: 'var(--ink-2)' }}>· {t}</p>
            ))}
            <p className="text-[11px] leading-relaxed mt-3 pt-3" style={{ borderTop: '1px solid var(--line)', color: 'var(--ink-2)' }}>
              <strong style={{ color: 'var(--ink)' }}>Worth reconsidering:</strong> the sender is{' '}
              <code>noreply@</code>. People do reply to these, and a reply that silently
              disappears is worse than no email. A monitored address costs nothing here.
            </p>
          </div>
        </div>

        <div className="dm-card p-4 mt-3">
          <p className="text-[11px] font-black uppercase tracking-widest mb-2.5" style={{ color: 'var(--ink-3)' }}>
            Sends that are not ours to design
          </p>
          <p className="text-[12px] leading-relaxed" style={{ color: 'var(--ink-2)' }}>
            Sign-up confirmation and password reset are rendered by Supabase from templates in its
            dashboard, not from this repo. They are the first email a new person ever gets from the
            product and currently carry none of this. Restyling them is a separate job, done in
            Supabase, and it is the highest-value email work available.
          </p>
        </div>
      </Block>
    </>
  )
}
