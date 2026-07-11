// Evasion + Scunthorpe test matrix for the profanity matcher.
//   npx tsx scripts/test-profanity.mts
import { containsProfanity, usernameHasProfanity, titleHasSlur } from '../src/lib/profanity/index'

const text = (s: string, e: boolean) => [s, e, containsProfanity] as const
const user = (s: string, e: boolean) => [s, e, usernameHasProfanity] as const
const title = (s: string, e: boolean) => [s, e, titleHasSlur] as const

const cases = [
  // ── plain hits, multi-language ──
  text('ty kokot', true), text('si pičús', true), text('do prdele', true),
  text('was für ein arschloch', true), text('hijo de puta', true),
  text('какая хуйня', true), text('kurwa mać', true),
  // ── evasion register ──
  text('KoKoT', true),                    // 1 case
  text('pičá', true),                     // 2 diacritics
  text('fuuuuck this', true),             // 3 stretching
  text('kuurva', true),                   // 3 stretching
  text('k0k0t jeden', true),              // 4 leetspeak
  text('$h1t happens', true),             // 4 leetspeak
  text('kоkоt', true),                    // 5 Cyrillic homoglyph о
  text('k.o.k.o.t', true),                // 6 separators
  text('k-o-k-o-t', true),                // 6 separators
  text('k o k o t', true),                // 7 spaced out
  text('kokotom nazval', true),           // 8 inflection (instrumental)
  text('jebali na to', true),             // 8 inflection (verb past)
  text('skurvení všetci', true),          // 8 inflection
  text('bitches everywhere', true),       // 9 plural
  text('debilné reči', true),             // 8 stem debil-
  // ── phrases ──
  text('blow job tips', true), text('2 girls 1 cup', true),
  // ── Scunthorpe: must NOT trip ──
  text('great analysis of class systems', false),
  text('Scunthorpe United fan', false),
  text('každú sekundu to sledujem', false),
  text('queer artist from Bratislava', false),
  text('hrám na fagot', false),
  text('pablo picasso a milan kundera', false),
  text('picnic pri jazere', false),
  text('assistant manager', false),
  text('ideme na piknik s deťmi', false),
  text('the sun is shining', false),      // stretching collapse nesmie vyrobiť hit
  text('als ich 5 war', false),           // leet fold nesmie kaziť normálny text
  text('odporúčam ho každému', false),    // sk "ho" = zámeno
  text('krásny gól v derby', false),      // sk gól
  text('moje znamenie je býk', false),    // sk býk
  text('piš mi kedykoľvek', false),       // sk piš
  text('pros and cons of it', false),
  text('thanks for this xx', false),      // kisses sign-off
  text('best bloody mary in town', false),
  text('documentary about homo sapiens', false),
  text('beach bum lifestyle', false),
  // ── usernames ──
  user('kokot123', true), user('xX_k0k0t_Xx', true), user('n1gger_fan', true),
  user('k_o_k_o_t', true), user('kоkоt99', true),    // homoglyph
  user('kurvicka_22', true), user('jebko007', true),
  user('sekunda_22', false), user('picasso_art', false), user('kundera_fan', false),
  user('kikelet_hu', false), user('classy_ana', false), user('fagot_hrac', false),
  // ── titles: severe only ──
  title('Fucking Åmål', false), title('Reservoir Dogs', false),
  title('kokot: the movie', true), title('k0k0t returns', true),
] as const

let fail = 0
for (const [input, expected, fn] of cases) {
  const got = fn(input)
  if (got !== expected) { console.log(`FAIL: ${fn.name}("${input}") = ${got}, expected ${expected}`); fail++ }
}
console.log(fail === 0 ? `ALL ${cases.length} PASSED` : `${fail}/${cases.length} FAILED`)
process.exit(fail === 0 ? 0 : 1)
