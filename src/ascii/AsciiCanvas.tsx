import { useEffect, useRef } from 'react'
import { getTheme, subscribeTheme, type Theme } from '../theme'

export type Pointer = { x: number; y: number; active: boolean }

export type Frame = {
  w: number
  h: number
  t: number
  dt: number
  pointer: Pointer
  cw: number
  ch: number
}

export type Label = {
  x: number
  y: number
  text: string
  tone?: 'dim' | 'bright' | 'accent'
  align?: 'left' | 'right'
}

export type Scene = {
  draw(ctx: CanvasRenderingContext2D, f: Frame): void
  labels?(f: Frame): Label[]
  ready?: Promise<unknown>
}

export const ink = (v: number) => {
  const c = Math.round(Math.max(0, Math.min(1, v)) * 255)
  return `rgb(${c},${c},${c})`
}
export const accentInk = (v: number) => {
  const c = Math.round(Math.max(0, Math.min(1, v)) * 255)
  return `rgb(${c},${Math.round(c * 0.12)},0)`
}

const RAMP = ' .:-=+*#%@'
const SCRAMBLE = '!/\\|<>[]{}01+=*#%'
const PALETTES: Record<Theme, { tones: string[]; accent: string; cool: string[]; second: string; weight: number }> = {
  dark: {
    tones: ['#3b3a37', '#5f5d59', '#8b8883', '#bcb8b0', '#e8e4dc'],
    accent: '#c75b3f',
    cool: ['#353a41', '#58606b', '#828c9a', '#b1bbca', '#dce4ef'],
    second: '#d9a441',
    weight: 400,
  },
  light: {
    tones: ['#a9a49b', '#7f7b74', '#56534e', '#33312e', '#12110f'],
    accent: '#a63e24',
    cool: ['#9aa3af', '#6f7a89', '#4a5462', '#2c3440', '#10151c'],
    second: '#8a5c0c',
    weight: 600,
  },
}
const STEPS = 5
const FONT_FAMILY = '"JetBrains Mono Variable", ui-monospace, monospace'

const hash = (n: number) => {
  let x = (n | 0) ^ 0x9e3779b9
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b)
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35)
  x ^= x >>> 16
  return (x >>> 0) / 4294967296
}

type Props = {
  scene: Scene
  className?: string
  fontSize?: (w: number) => number
  revealDuration?: number
  label?: string
}

export function AsciiCanvas({
  scene,
  className,
  fontSize = (w) => Math.max(6, Math.min(11, w / 170)),
  revealDuration = 1.8,
  label,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext('2d')
    const off = document.createElement('canvas')
    const octx = off.getContext('2d', { willReadFrequently: true })
    if (!ctx || !octx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer: Pointer = { x: 0, y: 0, active: false }
    let w = 0, h = 0, cols = 0, rows = 0, cw = 8, ch = 12, fs = 12
    let raf = 0
    let lastPaint = 0
    let chars: string[] = []
    let tones = new Int8Array(0)
    let prevChars: string[] = []
    let prevTones = new Int8Array(0)
    let prevLabels = ''
    let dirty = true
    let visible = true
    let start = performance.now()
    let last = start

    const measure = () => {
      const r = wrap.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      fs = Math.round(fontSize(w))
      ctx.font = `${fs}px ${FONT_FAMILY}`
      cw = ctx.measureText('M').width
      ch = Math.round(fs * 1.12)
      cols = Math.max(1, Math.floor(w / cw))
      rows = Math.max(1, Math.floor(h / ch))
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      off.width = cols
      off.height = rows
      dirty = true
    }

    const render = (now: number) => {
      if (!(w > 0 && h > 0 && cols > 0 && rows > 0)) return
      const t = (now - start) / 1000
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const reveal = reduced ? 1 : 1 - Math.pow(2, (-10 * t) / revealDuration)
      const frame: Frame = { w, h, t: reduced ? 4 : t, dt, pointer, cw, ch }

      octx.setTransform(1, 0, 0, 1, 0, 0)
      octx.fillStyle = '#000'
      octx.fillRect(0, 0, cols, rows)
      octx.setTransform(cols / w, 0, 0, rows / h, 0, 0)
      scene.draw(octx, frame)
      const px = octx.getImageData(0, 0, cols, rows).data

      const n = cols * rows
      if (chars.length !== n) {
        chars = new Array(n)
        tones = new Int8Array(n)
        prevChars = []
        prevTones = new Int8Array(n)
      }
      const tick = Math.floor(t * 7)
      tones.fill(-1)
      for (let i = 0; i < n; i++) {
        const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2]
        let v = Math.max(r, g, b) / 255
        if (v < 0.06) continue
        const isAccent = r > 40 && g < r * 0.4 && b < r * 0.2
        const isBlue = b > 40 && r < b * 0.2
        const isCool = !isAccent && !isBlue && b > 40 && b > r * 1.12
        v += (hash(i * 31 + tick) - 0.5) * 0.07
        v = Math.max(0, Math.min(1, (v - 0.08) / 0.85))

        const gate = hash(i)
        if (gate > reveal) continue
        let c: string
        if (reveal < 0.995 && gate > reveal - 0.12) {
          c = SCRAMBLE[Math.floor(hash(i + tick * 977) * SCRAMBLE.length)]
        } else {
          c = RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(Math.pow(v, 0.85) * (RAMP.length - 1))))]
        }
        chars[i] = c
        const step = Math.min(STEPS - 1, Math.floor(v * STEPS))
        tones[i] = isAccent ? STEPS : isBlue ? STEPS * 2 + 1 : isCool ? STEPS + 1 + step : step
      }
      const labels = scene.labels && reveal > 0.9 ? scene.labels(frame) : []
      const labelKey = labels.map((l) => `${l.x | 0},${l.y | 0},${l.text},${l.tone}`).join('|')

      let same = !dirty && labelKey === prevLabels
      for (let i = 0; same && i < n; i++) if (tones[i] !== prevTones[i] || (tones[i] >= 0 && chars[i] !== prevChars[i])) same = false
      if (same) return
      dirty = false
      prevLabels = labelKey
      prevTones.set(tones)
      prevChars = chars.slice()

      const pal = PALETTES[getTheme()]
      ctx.clearRect(0, 0, w, h)
      ctx.font = `${pal.weight} ${fs}px ${FONT_FAMILY}`
      ctx.textBaseline = 'top'

      const colors = [...pal.tones, pal.accent, ...pal.cool, pal.second]
      for (let k = 0; k < colors.length; k++) {
        ctx.fillStyle = colors[k]
        for (let row = 0; row < rows; row++) {
          const o = row * cols
          let first = -1, last = -1
          for (let col = 0; col < cols; col++) if (tones[o + col] === k) { if (first < 0) first = col; last = col }
          if (first < 0) continue
          let line = ''
          for (let col = first; col <= last; col++) line += tones[o + col] === k ? chars[o + col] : ' '
          ctx.fillText(line, first * cw, row * ch)
        }
      }

      for (const l of labels) {
        const len = l.text.length
        let col = Math.round(l.x / cw)
        if (l.align === 'right') col -= len
        const row = Math.round(l.y / ch)
        if (row < 0 || row >= rows) continue
        col = Math.max(0, Math.min(cols - len, col))
        ctx.clearRect(col * cw, row * ch, len * cw, ch)
        ctx.fillStyle = l.tone === 'accent' ? pal.accent : l.tone === 'bright' ? pal.tones[4] : pal.tones[2]
        ctx.fillText(l.text, col * cw, row * ch)
      }
    }

    const loop = (now: number) => {
      raf = 0
      if (!visible || document.hidden) return
      if (reduced || now - lastPaint > 1000 / 60 - 2) {
        lastPaint = now
        render(now)
      }
      if (!reduced) raf = requestAnimationFrame(loop)
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop)
    }

    const onPointer = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
      pointer.active = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= r.width && pointer.y <= r.height
      if (reduced) kick()
    }
    const onLeave = () => {
      pointer.active = false
    }

    const ro = new ResizeObserver(() => {
      measure()
      if (reduced) kick()
    })
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) kick()
    })
    const onVis = () => {
      if (!document.hidden) {
        last = performance.now()
        kick()
      }
    }

    let cancelled = false
    Promise.allSettled([document.fonts.load(`12px ${FONT_FAMILY}`), scene.ready]).then(() => {
      if (cancelled) return
      measure()
      start = last = performance.now()
      ro.observe(wrap)
      io.observe(wrap)
      kick()
    })
    const unsubTheme = subscribeTheme(() => {
      dirty = true
      kick()
    })
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onPointer, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVis)

    return () => {
      cancelled = true
      unsubTheme()
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [scene, fontSize, revealDuration])

  return (
    <div ref={wrapRef} className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <canvas ref={canvasRef} className="block" />
    </div>
  )
}
