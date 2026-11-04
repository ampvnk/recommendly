// The soundtrack, synthesised from nothing: no sample or licence to clear.
// 120 BPM, A minor while the chat piles up, resolving to C major at the turn.
// Usage: node audio.mjs out.wav
import { writeFileSync } from 'node:fs'
import './timeline.js'
const TL = globalThis.TL
const SR = 44100, N = Math.round(SR * TL.duration)
const music = [new Float32Array(N), new Float32Array(N)], fx = [new Float32Array(N), new Float32Array(N)], duck = new Float32Array(N)
let seed = 7
const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1
const midi = n => 440 * 2 ** ((n - 69) / 12)
const add = (bus, i, l, r = l) => { if (i >= 0 && i < N) { bus[0][i] += l; bus[1][i] += r } }

function kick(t, g = 0.9) {
  const s = Math.round(t * SR); let ph = 0
  for (let i = 0; i < SR * 0.32; i++) {
    const u = i / SR; ph += 2 * Math.PI * (46 + 130 * Math.exp(-u * 34)) / SR
    add(fx, s + i, Math.sin(ph) * Math.exp(-u * 11) * g)
    if (s + i < N && s + i >= 0) duck[s + i] = Math.max(duck[s + i], Math.exp(-u * 9))
  }
}
function noiseHit(t, len, decay, g, bright = 0.92, bus = fx, pan = 0) {
  const s = Math.round(t * SR); let prev = 0
  for (let i = 0; i < SR * len; i++) {
    const n = rnd(), hp = n - prev * bright; prev = n
    const v = hp * Math.exp(-i / SR * decay) * g
    add(bus, s + i, v * (1 - pan), v * (1 + pan))
  }
}
const clap = t => { for (const o of [0, 0.011, 0.023]) noiseHit(t + o, 0.16, 30, 0.13, 0.75) }
function pluck(t, note, len, g, pan = 0, open = 1) {
  const s = Math.round(t * SR), f = midi(note)
  for (const det of [-0.08, 0, 0.09]) {
    let lp = 0, ph = Math.random() * 0 + det * 0.3
    for (let i = 0; i < SR * len; i++) {
      const u = i / SR; ph += f * 2 ** (det / 12) / SR; if (ph >= 1) ph -= 1
      const a = (0.1 + open * 0.42 * Math.exp(-u * 7))
      lp += a * ((2 * ph - 1) - lp)
      const v = lp * Math.exp(-u * 4.2) * Math.min(1, u * 300) * Math.min(1, (len - u) * 40) * g
      add(music, s + i, v * (1 - pan), v * (1 + pan))
    }
  }
}
function bass(t, note, len, g, open = 0.2) {
  const s = Math.round(t * SR), f = midi(note); let ph = 0, lp = 0
  for (let i = 0; i < SR * len; i++) {
    const u = i / SR; ph += f / SR; if (ph >= 1) ph -= 1
    lp += open * ((ph < 0.5 ? 1 : -1) - lp)
    const v = (lp * 0.55 + Math.sin(2 * Math.PI * ph) * 0.6) * Math.min(1, u * 200) * Math.min(1, (len - u) * 40) * g
    add(music, s + i, v)
  }
}
function bell(t, note, g, pan = 0) {
  const s = Math.round(t * SR), f = midi(note)
  for (const [m, a, d] of [[1, 1, 4], [2, 0.5, 7], [3.01, 0.25, 11], [4.2, 0.12, 18]])
    for (let i = 0; i < SR * 1.1; i++) {
      const u = i / SR, v = Math.sin(2 * Math.PI * f * m * u) * a * Math.exp(-u * d) * Math.min(1, u * 800) * g
      add(fx, s + i, v * (1 - pan), v * (1 + pan))
    }
}
function pop(t, g, pitch, pan) {
  const s = Math.round(t * SR); let ph = 0
  for (let i = 0; i < SR * 0.09; i++) {
    const u = i / SR; ph += (pitch * (1 + 0.8 * Math.min(1, u * 40))) / SR
    const v = Math.sin(2 * Math.PI * ph) * Math.exp(-u * 45) * g
    add(fx, s + i, v * (1 - pan), v * (1 + pan))
  }
}
function riser(a, b, g) {
  let lp = 0
  for (let i = Math.round(a * SR); i < b * SR; i++) {
    const k = (i / SR - a) / (b - a)
    lp += (0.01 + k * k * 0.5) * (rnd() - lp)
    add(fx, i, lp * k * k * g)
  }
}
function suck(a, b, g) { // the chat falling into the mark
  let ph = 0
  for (let i = Math.round(a * SR); i < b * SR; i++) {
    const k = (i / SR - a) / (b - a)
    ph += (900 * (1 - k) ** 2 + 60) / SR
    add(fx, i, Math.sin(2 * Math.PI * ph) * Math.sin(Math.PI * k) * g)
  }
}
function impact(t, g) {
  const s = Math.round(t * SR)
  for (let i = 0; i < SR * 0.9; i++) { const u = i / SR; add(fx, s + i, Math.sin(2 * Math.PI * (38 + 60 * Math.exp(-u * 18)) * u) * Math.exp(-u * 5) * g) }
  noiseHit(t, 0.5, 9, 0.16, 0.6)
}

// ── Rhythm ──
const beat = 0.5
for (let t = 0; t < 5.4; t += beat) kick(t, t < 2.5 ? 0.75 : 0.85)
for (let t = 6; t < 13.5; t += beat) kick(t)
kick(13.5, 1); kick(14, 0.8); kick(14.5, 0.8)
for (let t = 2.5; t < 5.5; t += beat / 2) noiseHit(t + beat / 4, 0.04, 90, 0.045 + (t - 2.5) * 0.012, 0.95, fx, 0.15)
for (let t = 6; t < 14.5; t += beat / 2) noiseHit(t + beat / 4, 0.05, 80, 0.07, 0.95, fx, 0.12)
for (let t = 6.5; t < 13.5; t += 2 * beat) clap(t)
clap(14.5)

// ── Before the turn: one note, nothing resolved ──
for (let t = 0; t < 5.5; t += beat / 2) bass(t, 33, 0.2, 0.2, 0.08 + t * 0.02)
TL.words.forEach(([t], i) => pluck(t, [69, 72, 74, 76, 79][i], 0.3, 0.28, i % 2 ? 0.2 : -0.2, 1))
TL.words.forEach(([t]) => noiseHit(t, 0.07, 60, 0.12, 0.8))

// ── After it: F C G Am, then home to C ──
const CHORDS = [[53, [65, 69, 72, 77]], [48, [64, 67, 72, 76]], [55, [62, 67, 71, 74]], [45, [64, 69, 72, 76]]]
for (let t = 6, i = 0; t < 13.5; t += 2, i++) {
  const [root, notes] = CHORDS[i % 4]
  for (let k = 0; k < 8; k++) {
    const at = t + k * beat / 2
    if (at >= 13.5) break
    bass(at, root - 12, 0.22, 0.2, 0.14)
    if ([0, 3, 6].includes(k)) notes.forEach((n, j) => pluck(at, n, 0.36, 0.1, (j - 1.5) * 0.28, 0.6 + (t - 6) * 0.04))
  }
}
for (const n of [48, 60, 64, 67, 72, 76]) pluck(13.5, n, 1.45, 0.11, 0, 0.9)
bass(13.5, 36, 1.4, 0.24, 0.1)

// ── What the picture does ──
TL.bubbles.forEach((b, i) => pop(b.t, 0.13 + i * 0.004, 520 + (i % 5) * 70 + i * 16, i % 3 === 2 ? 0.3 : -0.3))
riser(3.9, 5.5, 0.34)
suck(5.5, 5.82, 0.24)
impact(6, 0.75); bell(6, 84, 0.1)
bell(6.5, 79, 0.05)
for (let i = 0; i < TL.typed.text.length; i++) noiseHit(TL.typed.start + i * (TL.typed.end - TL.typed.start) / TL.typed.text.length, 0.018, 260, 0.2, 0.7)
bell(TL.free, 88, 0.09)
TL.places.forEach((t, i) => pop(t, 0.22, 600 + i * 150, (i - 1) * 0.3))
TL.lands.forEach((t, i) => { bell(t, [84, 88, 91][i], 0.13, (i - 1) * 0.2); noiseHit(t, 0.05, 70, 0.1, 0.7) })
for (let i = 0; i < 9; i++) pop(TL.score.open + 0.1 + i * 0.04, 0.07, 700 + i * 90, 0)
pop(11.45, 0.18, 1300, 0)
noiseHit(11.75, 0.12, 30, 0.14, 0.7)
TL.steps.forEach((t, i) => { pop(t, 0.24, 520 + i * 180, 0); noiseHit(t, 0.05, 60, 0.1, 0.8) })
impact(13.5, 0.5); bell(13.5, 84, 0.12); bell(13.5, 91, 0.07)

// ── Mix: music breathes around the kick; soft-clip; fade only the very tail ──
const buf = Buffer.alloc(44 + N * 4)
let peak = 0
const L = new Float32Array(N), R = new Float32Array(N)
for (let i = 0; i < N; i++) {
  const side = 1 - 0.62 * duck[i], tail = Math.min(1, (TL.duration - i / SR) / 0.35)
  L[i] = Math.tanh((music[0][i] * side + fx[0][i]) * 1.15) * tail
  R[i] = Math.tanh((music[1][i] * side + fx[1][i]) * 1.15) * tail
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]))
}
const gain = 0.89 / peak
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16)
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28)
buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40)
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(L[i] * gain * 32767), 44 + i * 4)
  buf.writeInt16LE(Math.round(R[i] * gain * 32767), 46 + i * 4)
}
writeFileSync(process.argv[2], buf)
let rms = 0; for (let i = 0; i < N; i++) rms += (L[i] * gain) ** 2
console.log('peak gain', gain.toFixed(3), 'rms dBFS', (10 * Math.log10(rms / N)).toFixed(1))
