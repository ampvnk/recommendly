'use client'
import { useEffect, useRef, useState } from 'react'
import { X, Download, Check, Copy, Share2, Loader2, ImageDown } from 'lucide-react'
import type { RecommendationList, Category } from '@/types'

// Návrh B story: a cobalt field, the mark, one big lowercase line in
// Bricolage, and the link in a white pill for the sticker to sit on.
const COBALT = '#2944D6', ON_COBALT = '#E4E8FF', WHITE = '#FFFFFF'
const DISPLAY = '"Bricolage Grotesque", system-ui, sans-serif'
const SANS = 'Inter, system-ui, sans-serif'
const MONO = '"JetBrains Mono", ui-monospace, monospace'

const CAT_STYLE: Record<Category, { one: string; color: string }> = {
  movies:   { one: 'movie',   color: '#E0533D' },
  series:   { one: 'show',    color: '#E89A1E' },
  books:    { one: 'book',    color: '#2E9D6A' },
  music:    { one: 'song',    color: '#9B51E0' },
  games:    { one: 'game',    color: '#1E88C8' },
  podcasts: { one: 'podcast', color: '#D64A93' },
  places:   { one: 'place',   color: '#0E9C9C' },
}

// Instagram draws its profile row over the top of a story and its reply bar
// over the bottom. Nothing readable may sit outside this band.
const SAFE_TOP = 250
const SAFE_BOTTOM = 1670

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
      if (lines.length === maxLines) {
        lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+\S*$/, '') + '…'
        return lines
      }
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines.slice(0, maxLines)
}

function drawStory(canvas: HTMLCanvasElement, list: RecommendationList, shareUrl: string) {
  const W = 1080, H = 1920, X = 104
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const cat = CAT_STYLE[list.category]

  ctx.fillStyle = COBALT
  ctx.fillRect(0, 0, W, H)

  // ── Top row: the mark, and which shelf this is ──
  const top = SAFE_TOP
  const m = 136, k = m / 64
  ctx.save()
  ctx.translate(X, top)
  ctx.scale(k, k)
  ctx.strokeStyle = WHITE
  ctx.lineWidth = 3.2
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.stroke(new Path2D('M15 36 h9 l4 6 h8 l4 -6 h9 v8 a5 5 0 0 1 -5 5 h-24 a5 5 0 0 1 -5 -5 z'))
  ctx.stroke(new Path2D('M32 13 v20 M25 26 l7 7 l7 -7'))
  ctx.restore()

  ctx.textBaseline = 'middle'
  ctx.textAlign = 'right'
  ctx.font = `500 42px ${MONO}`
  const tag = `${list.category} list`
  const tagW = ctx.measureText(tag).width
  ctx.fillStyle = ON_COBALT
  ctx.fillText(tag, W - X, top + m / 2)
  ctx.fillStyle = cat.color
  roundRect(ctx, W - X - tagW - 52, top + m / 2 - 18, 36, 36, 10)
  ctx.fill()

  // ── The ask ──
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = WHITE
  ctx.font = `700 156px ${DISPLAY}`
  ;(ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '-4.5px'
  const ask = wrapText(ctx, `drop me a ${cat.one} tip`, W - 2 * X, 3)
  let y = 820
  for (const line of ask) { ctx.fillText(line, X, y); y += 150 }
  ;(ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '0px'

  // ── The list, and the promise ──
  y += 30
  ctx.fillStyle = ON_COBALT
  ctx.font = `600 58px ${SANS}`
  for (const line of wrapText(ctx, list.title, W - 2 * X, 2)) { ctx.fillText(line, X, y); y += 74 }
  if (list.description) {
    ctx.font = `400 46px ${SANS}`
    for (const line of wrapText(ctx, list.description, W - 2 * X, 2)) { ctx.fillText(line, X, y); y += 62 }
  }
  ctx.font = `400 46px ${SANS}`
  ctx.fillText('no account needed.', X, y + 8)

  // ── The link, in the white pill the sticker goes on ──
  const pillH = 168, pillY = SAFE_BOTTOM - 40 - pillH
  ctx.fillStyle = WHITE
  roundRect(ctx, X, pillY, W - 2 * X, pillH, pillH / 2)
  ctx.fill()
  ctx.fillStyle = COBALT
  ctx.font = `500 50px ${MONO}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const url = shareUrl.replace(/^https?:\/\//, '')
  ctx.fillText(url.length > 30 ? url.slice(0, 29) + '…' : url, W / 2, pillY + pillH / 2 + 2)
}

export default function ShareStoryModal({ list, shareUrl, onClose }: {
  list: RecommendationList
  shareUrl: string
  onClose: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [copied, setCopied] = useState(false)
  const [canShareFiles, setCanShareFiles] = useState(false)
  const [busy, setBusy] = useState<null | 'share' | 'save'>(null)

  useEffect(() => {
    // The canvas only sees a face once the browser has loaded it, so ask for
    // the three it uses before drawing.
    Promise.all([
      document.fonts.load(`700 156px ${DISPLAY}`),
      document.fonts.load(`600 58px ${SANS}`),
      document.fonts.load(`500 50px ${MONO}`),
    ]).catch(() => null).then(() => {
      if (canvasRef.current) drawStory(canvasRef.current, list, shareUrl)
    })
  }, [list, shareUrl])

  useEffect(() => {
    // Feature-detect native file sharing (mobile). The share sheet is what lets
    // the user pick "Instagram → Stories" or "Save Image" to the gallery.
    try {
      const probe = new File([new Blob()], 'probe.png', { type: 'image/png' })
      setCanShareFiles(!!navigator.canShare?.({ files: [probe] }))
    } catch {
      setCanShareFiles(false)
    }
  }, [])

  function canvasToFile(): Promise<File | null> {
    return new Promise(resolve => {
      const c = canvasRef.current
      if (!c) return resolve(null)
      c.toBlob(blob => {
        resolve(blob ? new File([blob], `recommendly-${list.category}-story.png`, { type: 'image/png' }) : null)
      }, 'image/png')
    })
  }

  // Classic download — reliable on desktop; on iOS Safari it opens the image
  // in a tab, which is why mobile uses the share sheet instead.
  function download() {
    canvasRef.current?.toBlob(blob => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `recommendly-${list.category}-story.png`
      a.click()
      URL.revokeObjectURL(a.href)
    }, 'image/png')
  }

  // Opens the phone's native share sheet with the PNG attached: from there the
  // user taps Instagram (→ Stories) or "Save Image" to the gallery.
  async function shareStory() {
    setBusy('share')
    try {
      const file = await canvasToFile()
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'My Recommendly', text: shareUrl })
      } else {
        download()
      }
    } catch (err) {
      // AbortError = user dismissed the sheet; ignore. Fall back only on real failures.
      if ((err as Error)?.name !== 'AbortError') download()
    } finally {
      setBusy(null)
    }
  }

  // Save straight to the gallery on mobile via the share sheet ("Save Image"),
  // or a normal download elsewhere.
  async function saveImage() {
    setBusy('save')
    try {
      const file = await canvasToFile()
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] })
      } else {
        download()
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') download()
    } finally {
      setBusy(null)
    }
  }

  function copyLink() {
    navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center px-4 bg-ink/40" onClick={onClose}>
      <div className="bg-surface border border-line rounded-card shadow-lift w-full max-w-sm max-h-[92vh] flex flex-col overflow-hidden animate-pop-in"
        onClick={e => e.stopPropagation()}>

        {/* Fixed header — stays put while the preview scrolls */}
        <div className="shrink-0 flex items-center justify-between px-5 sm:px-6 pt-5 sm:pt-6 pb-4">
          <h3 className="font-display text-xl font-bold text-ink">Instagram story</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-ink-3 hover:text-ink hover:bg-sunken transition-all" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto modal-scroll px-5 sm:px-6 pb-5 sm:pb-6">
        {/* Preview */}
        <div className="rounded-ui overflow-hidden border border-line mb-4 bg-sunken">
          <canvas ref={canvasRef} className="w-full h-auto block" style={{ aspectRatio: '1080 / 1920' }} />
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          {canShareFiles ? (
            <>
              {/* Mobile: the share sheet routes to Instagram Stories or the gallery */}
              <button onClick={shareStory} disabled={busy !== null}
                className="flex items-center justify-center gap-2 w-full min-h-12 px-4 text-white text-[15px] font-semibold rounded-ui transition-[filter,opacity] hover:brightness-110 disabled:opacity-60 bg-brand">
                {busy === 'share' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
                Share to Instagram Story
              </button>
              <button onClick={saveImage} disabled={busy !== null}
                className="flex items-center justify-center gap-2 w-full min-h-12 px-4 border border-ink text-ink text-[15px] font-semibold rounded-ui transition-colors hover:bg-sunken disabled:opacity-60">
                {busy === 'save' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageDown className="w-4 h-4" />}
                Save to photos
              </button>
            </>
          ) : (
            <button onClick={download}
              className="flex items-center justify-center gap-2 w-full min-h-12 px-4 text-white text-[15px] font-semibold rounded-ui transition-[filter] hover:brightness-110 bg-brand">
              <Download className="w-4 h-4" /> Download story image
            </button>
          )}
          <button onClick={copyLink}
            className="flex items-center justify-center gap-2 w-full min-h-12 px-4 border border-line-firm text-ink text-[15px] font-semibold rounded-ui transition-colors hover:border-ink">
            {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Link copied' : 'Copy link for the sticker'}
          </button>
        </div>

        <p className="text-[13px] text-ink-2 leading-relaxed mt-4">
          {canShareFiles ? (
            <>
              <span className="text-ink font-semibold">On your phone:</span> tap{' '}
              <span className="text-ink-2">Share to Instagram Story</span>, pick{' '}
              <span className="text-ink-2">Stories</span>, then add Instagram&apos;s{' '}
              <span className="text-ink-2">Link sticker</span> with your copied list link. Or{' '}
              <span className="text-ink-2">Save to photos</span> to post it later.
            </>
          ) : (
            <>
              <span className="text-ink font-semibold">How to:</span> download the image, add it to your story,
              then use Instagram&apos;s <span className="text-ink-2">Link sticker</span> with your copied link and
              place it over the white pill. <span className="text-ink-2">Tip: open this on your phone to share to Instagram in one tap.</span>
            </>
          )}
        </p>
        </div>
      </div>
    </div>
  )
}
