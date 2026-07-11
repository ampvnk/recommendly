// Regenerates src/lib/profanity/words.generated.ts
//   node scripts/generate-profanity.mjs
//
// Sources (all public):
//  • LDNOOBW word lists (en, cs, de, es, fr, it, pl, ru, hu)
//  • coffee-and-fun/google-profanity-words (en — includes leet variants)
//  • dsojevic/profanity-list (en — pattern alternatives, severity-tagged)
//  • scripts/profanity-sk.txt (hand-curated — no public Slovak list exists)
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const LDNOOBW = 'https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master'
const GOOGLE = 'https://raw.githubusercontent.com/coffee-and-fun/google-profanity-words/main/data/en.txt'
const DSOJEVIC = 'https://raw.githubusercontent.com/dsojevic/profanity-list/main/en.json'
const LANGS = ['en', 'cs', 'de', 'es', 'fr', 'it', 'pl', 'ru', 'hu']

// Entries we deliberately DROP — identity terms, medical anatomy and common
// words whose presence would block legitimate bios/notes (Scunthorpe problem).
const ALLOW = new Set([
  'sex', 'sexy', 'sexo', 'sexcam', 'sexual', 'sexuality', 'erotic', 'erotik',
  'erotisch', 'erotique', 'erotico', 'escort', 'nude', 'nudes', 'nudity',
  'penis', 'vagina', 'anus', 'rectum', 'semen', 'breast', 'breasts',
  'gay', 'gays', 'lesbian', 'lesbians', 'queer', 'homosexual', 'bisexual',
  'god', 'hell', 'damn', 'omg', 'butt', 'crap', 'poop', 'pee', 'stupid',
  'big black', 'strip club', 'bondage', 'dominatrix', 'fetish', 'femdom',
  'voyeur', 'threesome', 'swinger', 'spread legs', 'girl on',
  'fagot', 'fagots', // sk/cs: fagot = bassoon; the slur is caught as "faggot"/SEVERE
  'spac', 'willy', 'willies',
  // collisions with everyday words (sk: ho=him, gól, býk, piš; en/es/fr below)
  'ho', 'gol', 'byk', 'pis', 'bur',
  'con', 'cul',                    // es "with" / "pros and cons"; fr mild
  'xx', 'xxx',                     // sign-off kisses ("thanks xx")
  'homo', 'bloody', 'balls', 'dumb', 'fart', 'sadist', 'bum',
])

const normalize = (s) => s
  .toLowerCase()
  .normalize('NFD')
  .replace(/\p{M}+/gu, '')
  .replace(/ё/g, 'е')
  .trim()
  .replace(/\s+/g, ' ')

const words = new Set()
const phrases = new Set()

function add(entry) {
  const n = normalize(entry)
  if (!n || n.length < 2) return
  if (/^[0-9 ]+$/.test(n)) return              // pure numbers ("69") — too broad
  if (ALLOW.has(n)) return
  if (n.includes(' ')) phrases.add(n)
  else words.add(n)
}

const ingestLines = (raw) => raw.split('\n').forEach(add)

for (const lang of LANGS) {
  const res = await fetch(`${LDNOOBW}/${lang}`)
  if (!res.ok) { console.error(`ldnoobw/${lang}: HTTP ${res.status} — skipped`); continue }
  ingestLines(await res.text())
  console.log(`ldnoobw/${lang}: ok`)
}

const g = await fetch(GOOGLE)
if (g.ok) { ingestLines(await g.text()); console.log('google/en: ok') }
else console.error(`google/en: HTTP ${g.status} — skipped`)

const d = await fetch(DSOJEVIC)
if (d.ok) {
  const entries = await d.json()
  // `match` holds |-separated literal alternatives ("sh1t|shit|sh!t")
  for (const e of entries) for (const alt of (e.match ?? '').split('|')) add(alt)
  console.log(`dsojevic/en: ok (${entries.length} patterns)`)
} else console.error(`dsojevic/en: HTTP ${d.status} — skipped`)

ingestLines(readFileSync(join(ROOT, 'scripts', 'profanity-sk.txt'), 'utf8'))
console.log('sk: ok (local)')

const fmt = (arr) => JSON.stringify([...arr].sort(), null, 0).replace(/","/g, '",\n  "').replace('["', '[\n  "').replace('"]', '",\n]')

const out = `// AUTO-GENERATED — do not edit by hand. Regenerate with scripts/generate-profanity.mjs
// Sources: LDNOOBW (${LANGS.join(', ')}), google-profanity-words (en),
// dsojevic/profanity-list (en) + a hand-curated Slovak list (none exists publicly).
// All entries are pre-normalized: lowercase, diacritics stripped (piča → pica).
// Identity terms and medical anatomy are deliberately excluded — see the
// generator's ALLOW set — so legitimate bios ("queer artist") never trip it.

/** Single-word entries — matched against whole tokens only. */
export const BLOCKED_WORDS: string[] = ${fmt(words)}

/** Multi-word entries — matched as space-delimited substrings. */
export const BLOCKED_PHRASES: string[] = ${fmt(phrases)}
`
writeFileSync(join(ROOT, 'src', 'lib', 'profanity', 'words.generated.ts'), out)
console.log(`words: ${words.size}, phrases: ${phrases.size}`)
