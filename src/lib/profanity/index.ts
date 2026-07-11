// Profanity / slur blocklist — used on every surface where user text becomes
// visible to someone else (usernames, bios, list titles, recommender notes).
//
// ── Evasion register ──
// Tricks this matcher is built to catch, and the countermeasure for each:
//   1. Case games            "KoKoT"           → lowercase everything
//   2. Diacritics            "pičá, pîçà"      → strip combining marks
//   3. Letter stretching     "fuuuck, kuurva"  → collapse repeated-letter runs
//   4. Leetspeak             "k0k0t, $h1t"     → digit/symbol→letter fold
//   5. Homoglyphs            "kоkоt" (Cyr. о)  → confusable→Latin fold
//   6. Separators in a word  "k.o.k.o.t, k-okot" → squash punctuation per chunk
//   7. Spaced-out letters    "k o k o t"       → join runs of 1–2 char tokens
//   8. Slavic inflection     "kokotom, jebali" → curated STEMS as token prefixes
//   9. English plural        "bitches"         → trailing s/es strip
//  10. Username smuggling    "xX_k0k0t_Xx"     → severe substring scan post-fold
// Every fold only ADDS candidate strings — the original token is always
// checked too, so folds can't hide a plainly-written word.
//
// Non-goals (accepted misses): wildcard masking ("k***t"), phonetic
// misspelling ("kohkot"), and semantic insults with clean words. The optional
// AI layer (moderation.ts) is the safety net for those.
//
// Scunthorpe guard: free text is matched on whole tokens only, and STEMS are
// prefix-anchored curated roots — "sekunda", "Picasso", "Kundera", "picnic"
// and "analysis" never trip it (see scripts/test-profanity.mts).
import { BLOCKED_WORDS, BLOCKED_PHRASES } from './words.generated'

const WORD_SET = new Set(BLOCKED_WORDS)

// Substring-matched on usernames and titles. Keep SHORT and unambiguous —
// check every addition against legitimate-word collisions first
// (kike ⊂ hu "kikelet", fagot = sk/cs bassoon, pica ⊂ Picasso, kund ⊂ Kundera).
const SEVERE = [
  'nigg', 'negr', 'faggot', 'wetback', 'raghead', 'tranny',
  'kokot', 'kurva', 'skurv', 'zmrd', 'mrdka', 'buzerant', 'cigan', 'cigos',
  'jebat', 'pojeb', 'vyjeb', 'zajeb', 'chujov', 'hitler',
]

// Inflection roots, matched as token PREFIX only ("kokotom" ⊃ "kokot" at
// position 0). Slavic declension/conjugation makes exact-form lists leaky —
// roots close that hole. Same collision rule as SEVERE applies: no root may
// begin a legitimate word ('pic' ⊂ picnic and 'kund' ⊂ Kundera are why those
// two live as exact forms in the wordlist instead).
const STEMS = [
  'kokot', 'kurv', 'skurv', 'zkurv', 'jeba', 'jebe', 'jebk', 'jebl', 'jebn',
  'pojeb', 'vyjeb', 'zajeb', 'dojeb', 'najeb', 'rozjeb', 'prejeb',
  'mrdk', 'mrda', 'picus', 'picovin', 'kokotin', 'debil', 'kreten',
  'hajzl', 'buzn', 'buzerant', 'teplos', 'cigan', 'cigos', 'curak', 'curac',
  'chuj', 'pizd', 'zmrd', 'srack', 'nigg', 'faggot', 'tranny', 'retard',
]

// Lowercase, strip diacritics, unify Russian ё — mirrors the generator.
function normalize(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/\p{M}+/gu, '').replace(/ё/g, 'е')
}

const LEET: Record<string, string> = {
  '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b',
  '@': 'a', '$': 's', '!': 'i', '€': 'e', '+': 't',
}
function deleet(s: string): string {
  return s.replace(/[0134578@$!€+]/g, ch => LEET[ch] ?? ch)
}

// Unicode confusables that commonly stand in for Latin letters.
const HOMOGLYPHS: Record<string, string> = {
  'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x',
  'і': 'i', 'ѕ': 's', 'ј': 'j', 'к': 'k', 'т': 't', 'м': 'm', 'в': 'b',
  'н': 'h', 'α': 'a', 'ο': 'o', 'ε': 'e', 'ι': 'i', 'κ': 'k', 'ρ': 'p', 'τ': 't',
}
function foldHomoglyphs(s: string): string {
  return s.replace(/[а-яѕјαοειкρτ]/g, ch => HOMOGLYPHS[ch] ?? ch)
}

// All fold combinations of a token. Folds only add candidates — the original
// is always included — so a fold can never mask a plainly-written word.
function candidatesOf(token: string): string[] {
  const base = new Set<string>([token])
  base.add(deleet(token))
  base.add(foldHomoglyphs(token))
  base.add(foldHomoglyphs(deleet(token)))
  const out = new Set<string>()
  for (const b of base) {
    out.add(b)
    const c3 = b.replace(/(.)\1{2,}/g, '$1')   // "fuuuck" → "fuck"
    out.add(c3)
    out.add(b.replace(/(.)\1+/g, '$1'))        // "kuurva" → "kurva"
    if (c3.endsWith('es')) out.add(c3.slice(0, -2))
    if (c3.endsWith('s')) out.add(c3.slice(0, -1))
  }
  return [...out]
}

function isBlockedToken(token: string): boolean {
  for (const c of candidatesOf(token)) {
    if (WORD_SET.has(c)) return true
    for (const stem of STEMS) if (c.startsWith(stem)) return true
  }
  return false
}

// Tokens + anti-evasion extras: per-chunk punctuation squash ("k.o.k.o.t")
// and joins of spaced-out short tokens ("k o k o t").
function tokensOf(text: string): string[] {
  const n = normalize(text)
  const tokens = n.split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const extras: string[] = []
  for (const chunk of n.split(/\s+/)) {
    // deleet BEFORE squashing — "$h1t" would otherwise lose the $ and never
    // fold back to "shit" (the tokenizer splits on symbols)
    const squashed = deleet(chunk).replace(/[^\p{L}\p{N}]+/gu, '')
    if (squashed && squashed !== chunk) extras.push(squashed)
  }
  let run: string[] = []
  const flush = () => {
    if (run.length >= 2 && run.join('').length >= 4) extras.push(run.join(''))
    run = []
  }
  for (const t of tokens) {
    if (t.length <= 2) run.push(t)
    else flush()
  }
  flush()
  return [...tokens, ...extras]
}

/** Free text (bios, notes, list titles/descriptions, display names). */
export function containsProfanity(text: string | null | undefined): boolean {
  if (!text) return false
  const tokens = tokensOf(text)
  if (tokens.some(isBlockedToken)) return true
  const padded = ` ${normalize(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ')} `
  return BLOCKED_PHRASES.some(p => padded.includes(` ${p} `))
}

/** Item titles — severe slurs only, so real works aren't rejected. */
export function titleHasSlur(title: string | null | undefined): boolean {
  if (!title) return false
  const n = foldHomoglyphs(deleet(normalize(title)))
  return SEVERE.some(s => n.includes(s))
}

/** Usernames — token + stem checks plus severe substring scan, all folds applied. */
export function usernameHasProfanity(username: string): boolean {
  const n = foldHomoglyphs(deleet(normalize(username)))
  if (SEVERE.some(s => n.includes(s))) return true
  const tokens = n.split(/[^\p{L}]+/u).filter(Boolean)
  // "k_o_k_o_t" → also check the fully squashed form
  const squashed = tokens.join('')
  if (squashed !== n && (WORD_SET.has(squashed) || SEVERE.some(s => squashed.includes(s)))) return true
  return tokens.some(isBlockedToken)
}

/** Shared user-facing message — same wording on client and server. */
export const PROFANITY_MESSAGE = 'Please keep it friendly — remove the offensive language and try again.'
