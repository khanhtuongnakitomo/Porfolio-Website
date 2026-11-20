/**
 * Click sparks: a short burst of lines wherever you click, buttons and links included.
 * Each burst is randomised: number of sparks,
 * angle jitter, length, distance, speed and thickness, plus the odd dot, so no two look the same.
 * Only for mouse clicks on fine, hover-capable pointers, and off under prefers-reduced-motion.
 */
type Spark = { x: number; y: number; angle: number; len: number; dist: number; width: number; dur: number; dot: boolean; start: number }

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

let canvas: HTMLCanvasElement | null = null
let sparks: Spark[] = []
let raf = 0
let enabled = true
const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

export function setSparksEnabled(on: boolean) {
  enabled = on
}
export const sparksEnabled = () => enabled

function ensureCanvas() {
  if (canvas) return canvas
  canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.setAttribute('data-dev-ui', '')
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '2147482000' })
  document.body.appendChild(canvas)
  const size = () => {
    const dpr = window.devicePixelRatio || 1
    canvas!.width = innerWidth * dpr
    canvas!.height = innerHeight * dpr
  }
  size()
  window.addEventListener('resize', size)
  return canvas
}

function frame(now: number) {
  const cv = ensureCanvas()
  const g = cv.getContext('2d')!
  const dpr = window.devicePixelRatio || 1
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, innerWidth, innerHeight)
  const color = getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#201d1d'
  g.strokeStyle = color
  g.fillStyle = color
  g.lineCap = 'round'
  sparks = sparks.filter((s) => now - s.start < s.dur)
  for (const s of sparks) {
    const t = easeOut((now - s.start) / s.dur)
    const d = s.dist * t
    const l = s.len * (1 - t)
    const cos = Math.cos(s.angle)
    const sin = Math.sin(s.angle)
    g.globalAlpha = 1 - t * 0.6
    if (s.dot) {
      g.beginPath()
      g.arc(s.x + cos * (d + 4), s.y + sin * (d + 4), s.width * (1 - t) + 0.3, 0, Math.PI * 2)
      g.fill()
    } else {
      g.lineWidth = s.width
      g.beginPath()
      g.moveTo(s.x + cos * d, s.y + sin * d)
      g.lineTo(s.x + cos * (d + l), s.y + sin * (d + l))
      g.stroke()
    }
  }
  g.globalAlpha = 1
  raf = sparks.length ? requestAnimationFrame(frame) : 0
}

/** One randomised burst at (x, y). Exported for the dev menu. */
export function burst(x: number, y: number) {
  if (!fineHover.matches) return
  const n = Math.round(rand(6, 11))
  const turn = rand(0, Math.PI * 2)
  const start = performance.now()
  for (let i = 0; i < n; i++) {
    sparks.push({
      x,
      y,
      angle: turn + (i / n) * Math.PI * 2 + rand(-0.35, 0.35),
      len: rand(6, 15),
      dist: rand(14, 34),
      width: rand(1.4, 2.6),
      dur: rand(340, 620),
      dot: Math.random() < 0.18,
      start: start + rand(0, 40),
    })
  }
  if (!raf) raf = requestAnimationFrame(frame)
}

// Everywhere, buttons and links included; not inside text fields (it would cover the caret) or the dev tools.
const SKIP = 'input, textarea, select, [data-dev-ui]'

export function initSparks() {
  // Safari before 18.2 fires a plain MouseEvent for click (no pointerType), so remember the last pointerup's type.
  let lastPointer = ''
  document.addEventListener('pointerup', (e) => (lastPointer = e.pointerType), { capture: true, passive: true })
  document.addEventListener('click', (e) => {
    const type = ('pointerType' in e && (e as PointerEvent).pointerType) || lastPointer
    if (!enabled || e.detail === 0 || type !== 'mouse' || reducedMotion.matches) return
    if (e.target instanceof Element && e.target.closest(SKIP)) return
    burst(e.clientX, e.clientY)
  })
}
