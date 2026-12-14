import { accentInk, type Frame, type Label, type Scene } from './AsciiCanvas'
import leftUrl from './assets/hand-left.png'
import rightUrl from './assets/hand-right.png'

const LEFT = { src: leftUrl, handPx: 480 }
const RIGHT = { src: rightUrl, handPx: 330 }
const GAP = { min: 0.02, max: 0.2 }
const LOOP_S = 7
const HOVER_GAP = 0.008
const CREDIT = { text: 'made by me', y: 355 }

type Hand = {
  img: HTMLCanvasElement
  tip: { x: number; y: number }
  handPx: number
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}

async function loadHand(src: string, handPx: number, reaching: 'left' | 'right'): Promise<Hand> {
  const img = new Image()
  img.src = src
  await img.decode()
  const { naturalWidth: w, naturalHeight: h } = img
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0)
  const a = ctx.getImageData(0, 0, w, h).data
  const inked = (x: number) => {
    let sum = 0, n = 0
    for (let y = 0; y < h; y++) if (a[(y * w + x) * 4 + 3] > 96) { sum += y; n++ }
    return n ? sum / n : -1
  }
  let x = reaching === 'right' ? w - 1 : 0
  const step = reaching === 'right' ? -1 : 1
  while (inked(x) < 0 && x + step >= 0 && x + step < w) x += step
  const tip = { x, y: inked(x) }

  ctx.globalCompositeOperation = 'destination-in'
  const g = reaching === 'right' ? ctx.createLinearGradient(0, 0, w * 0.15, 0) : ctx.createLinearGradient(w, 0, w * 0.85, 0)
  for (let i = 0; i <= 12; i++) {
    const t = i / 12
    g.addColorStop(t, `rgba(0,0,0,${t * t * (3 - 2 * t)})`)
  }
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  return { img: c, tip, handPx }
}

export function createCreation(): Scene {
  let left: Hand | null = null
  let right: Hand | null = null
  const ready = Promise.all([
    loadHand(LEFT.src, LEFT.handPx, 'right'),
    loadHand(RIGHT.src, RIGHT.handPx, 'left'),
  ]).then(([l, r]) => {
    left = l
    right = r
  })

  let near = 0
  let credit: Label | null = null

  const pose = (G: { x: number; y: number }, L: number, phase: number, hover: number) => {
    const loop = lerp(GAP.max, GAP.min, 0.5 - 0.5 * Math.cos(phase))
    const gap = lerp(loop, HOVER_GAP, hover)
    const back = (gap - HOVER_GAP) / (GAP.max - HOVER_GAP)
    const lift = (back * 0.07 + Math.sin(phase) * 0.04) * (1 - hover)
    const tip = { x: G.x - gap * L, y: G.y + lift * L }
    return { gap, tip, tilt: Math.atan2(tip.y - G.y, L * 2.4) }
  }

  const draw = (ctx: CanvasRenderingContext2D, f: Frame) => {
    if (!left || !right) return
    const wide = f.w > 900
    const reachR = (right.img.width - right.tip.x) / right.handPx
    const G = { x: f.w * (wide ? 0.54 : 0.55), y: f.h * (wide ? 0.34 : 0.3) }
    const L = Math.max(wide ? Math.min(f.w * 0.27, f.h * 0.45) : f.w * 0.33, (f.w * 1.03 - G.x) / reachR)
    const sR = L / right.handPx
    credit = { text: CREDIT.text, x: f.w - (f.w >= 768 ? 40 : 24), y: G.y + (CREDIT.y - right.tip.y) * sR, tone: 'dim', align: 'right' }

    const d = f.pointer.active ? Math.hypot(f.pointer.x - G.x, f.pointer.y - G.y) / L : 9
    near = lerp(near, clamp(1.5 - d * 0.9, 0, 1), 1 - Math.exp(-f.dt * 3))
    const phase = (f.t / LOOP_S) * Math.PI * 2
    const { gap, tip: tipL, tilt } = pose(G, L, phase, near)
    const tipR = { x: G.x, y: G.y }

    for (const [hand, tip, angle] of [[left, tipL, tilt], [right, tipR, 0]] as const) {
      const s = L / hand.handPx
      ctx.save()
      ctx.translate(tip.x, tip.y)
      ctx.rotate(angle)
      ctx.drawImage(hand.img, -hand.tip.x * s, -hand.tip.y * s, hand.img.width * s, hand.img.height * s)
      ctx.restore()
    }

    const fade = f.w * 0.12
    for (const [x0, x1] of [[0, fade], [f.w, f.w - fade]]) {
      const g = ctx.createLinearGradient(x0, 0, x1, 0)
      g.addColorStop(0, 'rgba(0,0,0,1)')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.fillRect(Math.min(x0, x1), 0, fade, f.h)
    }

    const spark = clamp((0.075 - gap) / 0.05, 0, 1)
    const tick = Math.floor(f.t * 14)
    if (spark > 0 && hash(tick * 7.7) < 0.55 + spark * 0.45) {
      ctx.strokeStyle = accentInk(0.6 + 0.4 * spark)
      ctx.lineWidth = f.cw * 0.9
      ctx.lineCap = 'round'
      const jag = (x0: number, y0: number, x1: number, y1: number, n: number, amp: number, seed: number) => {
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        for (let j = 1; j <= n; j++) {
          const t = j / n
          const off = j === n ? 0 : (hash(seed + j * 3.1) - 0.5) * amp
          ctx.lineTo(lerp(x0, x1, t) + off * 0.4, lerp(y0, y1, t) + off)
        }
        ctx.stroke()
      }
      jag(tipL.x - L * 0.01, tipL.y, tipR.x + L * 0.01, tipR.y, 4, L * 0.025 * spark, tick)
      const mx = (tipL.x + tipR.x) / 2, my = (tipL.y + tipR.y) / 2
      for (let k = 0; k < 2; k++) {
        if (hash(tick * 3 + k) > 0.35 + spark * 0.5) continue
        const ang = (k ? 1 : -1) * (Math.PI / 2) + (hash(tick + k * 9) - 0.5) * 1.6
        const len = L * (0.025 + 0.035 * spark) * (0.6 + hash(tick * 5 + k) * 0.6)
        jag(mx, my, mx + Math.cos(ang) * len, my + Math.sin(ang) * len, 3, L * 0.015, tick * 11 + k)
      }
    }
  }

  const labels = (): Label[] => (credit ? [credit] : [])

  return { draw, labels, ready }
}
