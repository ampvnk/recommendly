'use client'
import { useEffect, useRef, useState } from 'react'
import { X, Download, Check, Copy, Share2, Loader2, ImageDown } from 'lucide-react'
import type { RecommendationList, Category } from '@/types'

// Category visuals for the story canvas
// Light story. Most feeds are photos or dark, so paper reads as deliberate,
// and `accent` is the shelf colour from the design system.
const INK = '#1A1916', INK_2 = '#57544D', INK_3 = '#8E8A80'
const PAPER = '#FBFAF8', SUNKEN = '#F3F2EF', LINE_FIRM = '#D4D1C9'

const CAT_STYLE: Record<Category, { label: string; a: string; b: string; accent: string }> = {
  movies: { label: 'Movies', a: '#2B5CE0', b: '#7250D8', accent: '#2B5CE0' },
  series: { label: 'Series', a: '#7250D8', b: '#2B5CE0', accent: '#7250D8' },
  books:  { label: 'Books',  a: '#B4700F', b: '#BE3F82', accent: '#B4700F' },
  music:  { label: 'Music',  a: '#1E8E52', b: '#0E8598', accent: '#1E8E52' },
  games:    { label: 'Games',    a: '#C93F36', b: '#7250D8', accent: '#C93F36' },
  podcasts: { label: 'Podcasts', a: '#0E8598', b: '#2B5CE0', accent: '#0E8598' },
  places:   { label: 'Places',   a: '#BE3F82', b: '#B4700F', accent: '#BE3F82' },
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

// ── Vector category icons (lucide-style strokes, no emoji) ──────
function drawCategoryIcon(ctx: CanvasRenderingContext2D, category: Category, cx: number, cy: number, size: number, color: string) {
  const s = size / 24 // lucide icons live on a 24×24 grid
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(s, s)
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  if (category === 'movies') {
    // film
    roundRect(ctx, 3, 3, 18, 18, 3); ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(7, 3); ctx.lineTo(7, 21)
    ctx.moveTo(17, 3); ctx.lineTo(17, 21)
    ctx.moveTo(3, 12); ctx.lineTo(21, 12)
    ctx.moveTo(3, 7.5); ctx.lineTo(7, 7.5)
    ctx.moveTo(3, 16.5); ctx.lineTo(7, 16.5)
    ctx.moveTo(17, 7.5); ctx.lineTo(21, 7.5)
    ctx.moveTo(17, 16.5); ctx.lineTo(21, 16.5)
    ctx.stroke()
  } else if (category === 'series') {
    // tv
    roundRect(ctx, 2, 7, 20, 13, 2); ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(17, 2); ctx.lineTo(12, 7); ctx.lineTo(7, 2)
    ctx.stroke()
  } else if (category === 'books') {
    // book-open
    ctx.beginPath()
    ctx.moveTo(12, 7)
    ctx.bezierCurveTo(12, 5.5, 10, 4, 7.5, 4)
    ctx.lineTo(3, 4); ctx.lineTo(3, 19); ctx.lineTo(7.5, 19)
    ctx.bezierCurveTo(10, 19, 12, 20.5, 12, 22)
    ctx.bezierCurveTo(12, 20.5, 14, 19, 16.5, 19)
    ctx.lineTo(21, 19); ctx.lineTo(21, 4); ctx.lineTo(16.5, 4)
    ctx.bezierCurveTo(14, 4, 12, 5.5, 12, 7)
    ctx.lineTo(12, 22)
    ctx.stroke()
  } else if (category === 'games') {
    // gamepad — body, d-pad, two buttons
    roundRect(ctx, 2, 7, 20, 11, 5); ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(6, 12.5); ctx.lineTo(10, 12.5)
    ctx.moveTo(8, 10.5); ctx.lineTo(8, 14.5)
    ctx.stroke()
    ctx.fillStyle = color
    ctx.beginPath(); ctx.arc(15, 14, 1.2, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.arc(18, 11, 1.2, 0, Math.PI * 2); ctx.fill()
  } else if (category === 'podcasts') {
    // mic
    roundRect(ctx, 9, 2, 6, 13, 3); ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(19, 10); ctx.lineTo(19, 12)
    ctx.arc(12, 12, 7, 0, Math.PI)
    ctx.lineTo(5, 10)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(12, 19); ctx.lineTo(12, 22)
    ctx.stroke()
  } else if (category === 'places') {
    // map-pin
    ctx.beginPath()
    ctx.arc(12, 10, 8, Math.PI, Math.PI * 2)
    ctx.bezierCurveTo(20, 14, 15, 19, 12, 22)
    ctx.bezierCurveTo(9, 19, 4, 14, 4, 10)
    ctx.stroke()
    ctx.beginPath(); ctx.arc(12, 10, 3, 0, Math.PI * 2); ctx.stroke()
  } else {
    // music — two beamed eighth notes
    ctx.beginPath()
    ctx.moveTo(9, 18); ctx.lineTo(9, 5); ctx.lineTo(21, 3); ctx.lineTo(21, 16)
    ctx.stroke()
    ctx.fillStyle = color
    ctx.beginPath(); ctx.arc(6, 18, 3, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.arc(18, 16, 3, 0, Math.PI * 2); ctx.fill()
  }
  ctx.restore()
}

// up-arrow for the sticker placeholder
function drawArrowUp(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  const s = size / 24
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(s, s)
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(12, 19); ctx.lineTo(12, 5)
  ctx.moveTo(5, 12); ctx.lineTo(12, 5); ctx.lineTo(19, 12)
  ctx.stroke()
  ctx.restore()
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

function drawStory(canvas: HTMLCanvasElement, list: RecommendationList) {
  const W = 1080, H = 1920
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const cat = CAT_STYLE[list.category]

  // ── Background ──
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, W, H)

  // Blobs
  const blob = (x: number, y: number, r: number, color: string, alpha: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color + Math.round(alpha * 255).toString(16).padStart(2, '0'))
    g.addColorStop(1, color + '00')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
  }
  blob(150, 380, 700, cat.a, 0.10)
  blob(950, 1560, 800, cat.b, 0.09)

  // ── Logo (top, properly centered group) ──
  const logoY = SAFE_TOP + 60
  const logoSize = 72
  const gap = 28
  ctx.font = '800 52px Outfit, system-ui, sans-serif'
  const nameW = ctx.measureText('Recommendly').width
  const groupW = logoSize + gap + nameW
  const groupX = (W - groupW) / 2

  // Same mark as the favicon and <Logo>: brand gradient, 21.875% corner,
  // glyph at 0.625 of the side.
  const logoGrad = ctx.createLinearGradient(groupX, logoY, groupX + logoSize, logoY + logoSize)
  logoGrad.addColorStop(0, '#4F46E5')
  logoGrad.addColorStop(1, '#7C3AED')
  ctx.fillStyle = logoGrad
  roundRect(ctx, groupX, logoY, logoSize, logoSize, logoSize * 0.21875)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.font = `900 ${logoSize * 0.625}px Outfit, system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('R', groupX + logoSize / 2, logoY + logoSize / 2 + 2)
  ctx.fillStyle = INK_2
  ctx.font = '800 52px Outfit, system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('Recommendly', groupX + logoSize + gap, logoY + logoSize / 2 + 2)

  // ── Category chip (vector icon + label) ──
  const chipY = 560
  const chipH = 92
  const iconSize = 46
  ctx.font = '600 44px Outfit, system-ui, sans-serif'
  const labelW = ctx.measureText(cat.label).width
  const chipW = 56 + iconSize + 22 + labelW + 56
  const chipX = (W - chipW) / 2
  ctx.fillStyle = cat.accent + '1f'
  roundRect(ctx, chipX, chipY, chipW, chipH, chipH / 2)
  ctx.fill()
  ctx.strokeStyle = cat.accent + '4d'
  ctx.lineWidth = 2
  roundRect(ctx, chipX, chipY, chipW, chipH, chipH / 2)
  ctx.stroke()
  drawCategoryIcon(ctx, list.category, chipX + 56 + iconSize / 2, chipY + chipH / 2, iconSize, cat.accent)
  ctx.fillStyle = cat.accent
  ctx.textAlign = 'left'
  ctx.fillText(cat.label, chipX + 56 + iconSize + 22, chipY + chipH / 2 + 2)
  ctx.textAlign = 'center'

  // ── Headline ──
  ctx.fillStyle = INK_2
  ctx.font = '500 44px Outfit, system-ui, sans-serif'
  ctx.fillText('Recommend me', W / 2, 760)

  ctx.fillStyle = INK
  ctx.font = '900 96px Outfit, system-ui, sans-serif'
  const titleLines = wrapText(ctx, list.title, W - 160, 3)
  let y = 880
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, y)
    y += 110
  }

  // ── Description ──
  if (list.description) {
    ctx.fillStyle = INK_2
    ctx.font = 'italic 400 46px Outfit, system-ui, sans-serif'
    const descLines = wrapText(ctx, `"${list.description}"`, W - 240, 3)
    y += 20
    for (const line of descLines) {
      ctx.fillText(line, W / 2, y)
      y += 62
    }
  }

  // ── Link sticker placeholder ──
  const stY = 1270, stH = 190, stW = W - 280
  ctx.setLineDash([18, 14])
  ctx.strokeStyle = LINE_FIRM
  ctx.lineWidth = 4
  roundRect(ctx, (W - stW) / 2, stY, stW, stH, 40)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.font = '600 42px Outfit, system-ui, sans-serif'
  const phText = 'place your link sticker here'
  const phW = ctx.measureText(phText).width
  const arrowSize = 44
  const totalW = arrowSize + 18 + phW
  const phX = (W - totalW) / 2
  drawArrowUp(ctx, phX + arrowSize / 2, stY + stH / 2, arrowSize, INK_3)
  ctx.fillStyle = INK_3
  ctx.textAlign = 'left'
  ctx.fillText(phText, phX + arrowSize + 18, stY + stH / 2 + 2)
  ctx.textAlign = 'center'

  // ── Bottom line, kept clear of Instagram's reply bar ──
  const footY = SAFE_BOTTOM - 60
  ctx.font = '500 38px Outfit, system-ui, sans-serif'
  const footText = 'no sign-up needed'
  const footW = ctx.measureText(footText).width
  ctx.fillStyle = SUNKEN
  roundRect(ctx, (W - footW - 64) / 2, footY - 34, footW + 64, 68, 34)
  ctx.fill()
  ctx.fillStyle = INK_3
  ctx.fillText(footText, W / 2, footY + 2)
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
    // Make sure Outfit is loaded before drawing
    document.fonts.ready.then(() => {
      if (canvasRef.current) drawStory(canvasRef.current, list)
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
      <div className="frost-strong rounded-3xl shadow-lift w-full max-w-sm max-h-[92vh] flex flex-col overflow-hidden animate-pop-in"
        onClick={e => e.stopPropagation()}>

        {/* Fixed header — stays put while the preview scrolls */}
        <div className="shrink-0 flex items-center justify-between px-5 sm:px-6 pt-5 sm:pt-6 pb-4">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-[var(--cat-places)]" />
            <h3 className="text-sm font-bold text-ink">Share to Instagram Story</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-ink-3 hover:text-ink hover:bg-sunken transition-all" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto modal-scroll px-5 sm:px-6 pb-5 sm:pb-6">
        {/* Preview */}
        <div className="rounded-2xl overflow-hidden border border-line mb-4 bg-black/40">
          <canvas ref={canvasRef} className="w-full h-auto block" style={{ aspectRatio: '1080 / 1920' }} />
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          {canShareFiles ? (
            <>
              {/* Mobile: the share sheet routes to Instagram Stories or the gallery */}
              <button onClick={shareStory} disabled={busy !== null}
                className="flex items-center justify-center gap-2 w-full px-4 py-3 text-white text-sm font-bold rounded-xl transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0 shadow-[0_10px_30px_rgba(236,72,153,0.35)] bg-gradient-to-r from-purple-600 to-pink-600">
                {busy === 'share' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
                Share to Instagram Story
              </button>
              <button onClick={saveImage} disabled={busy !== null}
                className="frost flex items-center justify-center gap-2 w-full px-4 py-3 text-ink hover:text-ink text-sm font-semibold rounded-xl transition-all hover:bg-sunken disabled:opacity-60">
                {busy === 'save' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageDown className="w-4 h-4" />}
                Save to photos
              </button>
            </>
          ) : (
            <button onClick={download}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 text-white text-sm font-bold rounded-xl transition-all hover:-translate-y-0.5 shadow-lift bg-brand">
              <Download className="w-4 h-4" /> Download story image
            </button>
          )}
          <button onClick={copyLink}
            className="frost flex items-center justify-center gap-2 w-full px-4 py-3 text-ink-2 hover:text-ink text-sm font-semibold rounded-xl transition-all hover:bg-sunken">
            {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Link copied!' : 'Copy list link for the sticker'}
          </button>
        </div>

        <p className="text-[11px] text-ink-3 leading-relaxed mt-4">
          {canShareFiles ? (
            <>
              <span className="text-ink-2 font-semibold">On your phone:</span> tap{' '}
              <span className="text-ink-2">Share to Instagram Story</span>, pick{' '}
              <span className="text-ink-2">Stories</span>, then add Instagram&apos;s{' '}
              <span className="text-ink-2">Link sticker</span> with your copied list link. Or{' '}
              <span className="text-ink-2">Save to photos</span> to post it later.
            </>
          ) : (
            <>
              <span className="text-ink-2 font-semibold">How to:</span> download the image, add it to your story,
              then use Instagram&apos;s <span className="text-ink-2">Link sticker</span> and paste your copied list link
              into the dashed area. <span className="text-ink-2">Tip: open this on your phone to share to Instagram in one tap.</span>
            </>
          )}
        </p>
        </div>
      </div>
    </div>
  )
}
