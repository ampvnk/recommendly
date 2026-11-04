// Renders index.html frame by frame in headless Chromium: seek(t), screenshot, repeat.
// Usage: node render.mjs <framesDir> [t1,t2,... for stills only]
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import './timeline.js'

const here = dirname(fileURLToPath(import.meta.url))
const out = process.argv[2]
const stills = process.argv[3]?.split(',').map(Number)
mkdirSync(out, { recursive: true })

const bin = join(homedir(), 'Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell')
const chrome = spawn(bin, ['--remote-debugging-port=0', '--force-color-profile=srgb', '--hide-scrollbars',
  '--allow-file-access-from-files', `--user-data-dir=${join(out, '.profile')}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
const wsUrl = await new Promise((res, rej) => {
  let buf = ''
  chrome.stderr.on('data', d => { buf += d; const m = buf.match(/ws:\/\/\S+/); if (m) res(m[0]) })
  setTimeout(() => rej(new Error('chrome did not start: ' + buf)), 15000)
})
const ws = new WebSocket(wsUrl)
await new Promise(r => ws.addEventListener('open', r, { once: true }))
let id = 0
const pending = new Map()
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result) }
})
const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
  const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params, sessionId }))
})
const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true })
await send('Page.enable', {}, s)
await send('Runtime.enable', {}, s)
await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false }, s)
await send('Page.navigate', { url: pathToFileURL(join(here, 'index.html')).href }, s)
await new Promise(r => setTimeout(r, 1200))
const evalJs = async expression => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, s)
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
  return r.result.value
}
console.log('font loaded:', await evalJs(`document.fonts.load('900 100px Outfit').then(f => f.length)`))

const { fps, duration } = globalThis.TL
const times = stills ?? Array.from({ length: Math.round(fps * duration) }, (_, i) => i / fps)
const started = Date.now()
for (let i = 0; i < times.length; i++) {
  await evalJs(`seek(${times[i]})`)
  const { data } = await send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true }, s)
  const name = stills ? `still-${times[i].toFixed(2)}.png` : `f${String(i).padStart(5, '0')}.png`
  writeFileSync(join(out, name), Buffer.from(data, 'base64'))
  if (i % 60 === 0) console.log(i, '/', times.length, Math.round((Date.now() - started) / 1000) + 's')
}
console.log('done', times.length, 'frames in', Math.round((Date.now() - started) / 1000) + 's')
chrome.kill()
process.exit(0)
