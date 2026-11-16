import { useEffect, useRef, useState, type PointerEvent } from 'react'

/**
 * The ID card on its clip, in 2.5D: plain HTML and CSS transforms with a small spring simulation, no WebGL.
 *
 * - It hangs from a clip on a short strap, drops in when first seen, and swings with a little bounce.
 * - Drag it to pull it around, within MAX_STRETCH of where it hangs and never past the edges of its box,
 *   so it can't be dragged off screen or cropped. Let go and it springs back.
 * - A click (no drag) flips it to show the back.
 * - The simulation only runs while the card moves, and stops when it settles or scrolls out of view.
 */
const MAX_STRETCH = 130 // px the card can be pulled from rest
const STIFFNESS = 140 // spring back to rest
const DAMPING = 9 // a few soft swings, then still
const STRAP = 46 // px of strap between the clip and the card

export function HangingCard({ front, back, alt }: { front: string; back: string; alt: string }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const strapRef = useRef<HTMLSpanElement>(null)
  const [flipped, setFlipped] = useState(false)
  const sim = useRef({ x: 0, y: -320, vx: 0, vy: 0, dragging: false, raf: 0, last: 0, visible: true })
  const drawRef = useRef<() => void>(() => {})
  const drag = useRef<{ px: number; py: number; ox: number; oy: number; moved: boolean; t: number; lx: number; ly: number } | null>(null)

  useEffect(() => {
    const box = boxRef.current!
    const card = cardRef.current!
    const strap = strapRef.current!
    const s = sim.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) {
      s.y = 0
    }

    const draw = () => {
      // Swing: the strap angle, plus a lean from sideways speed; a slight 3D tilt from vertical speed.
      // The card hangs mostly upright: it leans a little with the strap and with sideways speed.
      const angle = Math.max(-12, Math.min(12, ((Math.atan2(s.x, STRAP + 160 + s.y) * 180) / Math.PI) * 0.4 - s.vx * 0.006))
      const tiltX = Math.max(-14, Math.min(14, -s.vy * 0.01))
      card.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0) rotate(${angle.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg)`
      // The strap runs from the clip (top centre) to the card's top edge.
      const dx = s.x
      const dy = STRAP + s.y
      const len = Math.max(8, Math.hypot(dx, dy))
      strap.style.height = `${len.toFixed(1)}px`
      strap.style.transform = `rotate(${((-Math.atan2(dx, dy) * 180) / Math.PI).toFixed(2)}deg)`
    }

    const step = (now: number) => {
      s.raf = 0
      const dt = Math.min(0.033, (now - (s.last || now)) / 1000) || 1 / 60
      s.last = now
      if (!s.dragging) {
        // Damped spring back to rest, integrated in two half steps for stability.
        for (let i = 0; i < 2; i++) {
          const h = dt / 2
          s.vx += (-STIFFNESS * s.x - DAMPING * s.vx) * h
          s.vy += (-STIFFNESS * s.y - DAMPING * s.vy) * h
          s.x += s.vx * h
          s.y += s.vy * h
        }
      }
      draw()
      const moving = s.dragging || Math.abs(s.x) + Math.abs(s.y) > 0.3 || Math.abs(s.vx) + Math.abs(s.vy) > 2
      if (moving && s.visible) s.raf = requestAnimationFrame(step)
      else if (!moving) {
        s.x = s.y = s.vx = s.vy = 0
        s.last = 0
        draw()
      }
    }
    const wake = () => {
      if (!s.raf && !still) {
        s.last = 0
        s.raf = requestAnimationFrame(step)
      }
    }
    ;(box as HTMLDivElement & { wake?: () => void }).wake = wake

    drawRef.current = draw
    draw()
    // Drop in the first time it is seen; pause while off screen.
    let dropped = still
    const io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting
      if (e.isIntersecting) {
        if (!dropped) dropped = true
        wake()
      }
    })
    io.observe(box)
    return () => {
      io.disconnect()
      cancelAnimationFrame(s.raf)
    }
  }, [])

  // Keep the card inside its box and within MAX_STRETCH of where it hangs.
  const clamp = (x: number, y: number) => {
    const d = Math.hypot(x, y)
    if (d > MAX_STRETCH) {
      x = (x / d) * MAX_STRETCH
      y = (y / d) * MAX_STRETCH
    }
    const box = boxRef.current!.getBoundingClientRect()
    const card = cardRef.current!
    const w = card.offsetWidth
    const h = card.offsetHeight
    const restLeft = (box.width - w) / 2
    const restTop = STRAP + 14
    x = Math.max(-restLeft + 6, Math.min(box.width - w - restLeft - 6, x))
    y = Math.max(-restTop + 20, Math.min(box.height - h - restTop - 6, y))
    return [x, y] as const
  }

  // Final guard: measure the tilted card and nudge it back if any corner pokes out of its box or the window.
  const keepInside = () => {
    const s = sim.current
    const card = cardRef.current!
    const box = boxRef.current!.getBoundingClientRect()
    const right = Math.min(box.right, innerWidth) - 4
    const left = Math.max(box.left, 0) + 4
    // Measure the card as drawn (tilt included), twice, since moving it changes the tilt a little.
    for (let i = 0; i < 2; i++) {
      drawRef.current()
      const r = card.getBoundingClientRect()
      if (r.right > right) s.x -= r.right - right
      if (r.left < left) s.x += left - r.left
      if (r.bottom > box.bottom - 4) s.y -= r.bottom - (box.bottom - 4)
    }
    drawRef.current()
  }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    const s = sim.current
    drag.current = { px: e.clientX, py: e.clientY, ox: s.x, oy: s.y, moved: false, t: performance.now(), lx: e.clientX, ly: e.clientY }
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.px
    const dy = e.clientY - d.py
    if (!d.moved && Math.hypot(dx, dy) < 5) return
    d.moved = true
    const s = sim.current
    s.dragging = true
    const now = performance.now()
    const dt = Math.max(1, now - d.t) / 1000
    const [x, y] = clamp(d.ox + dx, d.oy + dy)
    // Track release speed from the last pointer move.
    s.vx = (e.clientX - d.lx) / dt
    s.vy = (e.clientY - d.ly) / dt
    d.t = now
    d.lx = e.clientX
    d.ly = e.clientY
    s.x = x
    s.y = y
    keepInside()
    ;(boxRef.current as HTMLDivElement & { wake?: () => void }).wake?.()
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    const s = sim.current
    if (d && !d.moved) {
      setFlipped((f) => !f)
      // a little bounce when it flips
      s.vy -= 120
    }
    s.dragging = false
    s.vx = Math.max(-1600, Math.min(1600, s.vx))
    s.vy = Math.max(-1600, Math.min(1600, s.vy))
    ;(boxRef.current as HTMLDivElement & { wake?: () => void }).wake?.()
  }

  return (
    <div ref={boxRef} className="hang">
      <span className="hang__clip" aria-hidden />
      <span ref={strapRef} className="hang__strap" aria-hidden />
      <div
        ref={cardRef}
        className="hang__card"
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={alt}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setFlipped((f) => !f))}
      >
        <div className="hang__flip" data-flipped={flipped || undefined}>
          <img className="hang__face" src={front} alt="" draggable={false} />
          <img className="hang__face hang__face--back" src={back} alt="" draggable={false} />
          <span className="hang__hole" aria-hidden />
        </div>
      </div>
    </div>
  )
}
