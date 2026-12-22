import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'

/**
 * The ID card on a lanyard, in 2.5D: an HTML card on a simulated rope, drawn as an SVG band. No WebGL.
 *
 * The rope works like the React Bits Lanyard (reactbits.dev/c/components/lanyard): a chain of joints from the
 * clip to the card, each with a capped length, so the rope itself is what limits how far the card can go.
 * - The band is a little elastic: drag the card and the rope stretches, up to STRETCH times its length, then
 *   holds. There is no other limit than the rope (and the edges of the window).
 * - Let go and it springs back and swings until it settles. A click (no drag) flips the card.
 * - The simulation only runs while something moves, and pauses when the card is off screen.
 */
const SEGMENTS = 8 // joints in the rope
const STRETCH = 1.6 // the rope can be pulled to this many times its resting length, no further
const ELASTIC = 0.06 // how hard a stretched rope pulls back (per solver pass)
const GRAVITY = 2600 // px/s²
const DAMP = 0.992 // air drag per substep
const SUBSTEP = 1 / 120
const ITERATIONS = 14
const BAND = 18 // band width at rest, px

type P = { x: number; y: number; px: number; py: number }

export function HangingCard({ front, back, alt, label = '' }: { front: string; back: string; alt: string; label?: string }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const bandRef = useRef<SVGPathElement>(null)
  const edgeRef = useRef<SVGPathElement>(null)
  const pathId = 'hang-band-' + useId().replace(/:/g, '')
  const ringRef = useRef<SVGGElement>(null)
  const [flipped, setFlipped] = useState(false)
  const api = useRef<{ grab: (x: number, y: number) => void; move: (x: number, y: number) => void; release: (flip: boolean) => void } | null>(null)
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean; canTap: boolean } | null>(null)

  useEffect(() => {
    const box = boxRef.current!
    const card = cardRef.current!
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const startAtRest = still || window.matchMedia('(max-width: 767px), (pointer: coarse)').matches

    // Geometry, measured from the layout.
    let anchor = { x: 0, y: 10 }
    let rope = 160 // resting rope length
    let seg = rope / SEGMENTS
    let cw = 300
    let ch = 420
    let holeY = 15 // where the band meets the card, from its top edge

    const pts: P[] = []
    let angle = 0
    let av = 0
    let dragging = false
    let grabOff = { x: 0, y: 0 }
    let target = { x: 0, y: 0 }
    let raf = 0
    let last = 0
    let calm = 0
    let visible = true

    const at = (x: number, y: number): P => ({ x, y, px: x, py: y })
    const measure = () => {
      cw = card.offsetWidth
      ch = card.offsetHeight
      holeY = ch * 0.024 + 5.5
      anchor = { x: box.clientWidth / 2, y: 10 }
      // Half of what the box allows (that would put the card's bottom just above the box's bottom).
      rope = 0.5 * Math.max(90, Math.min(240, box.clientHeight - anchor.y - (ch - holeY) - 24))
      seg = rope / SEGMENTS
    }
    const layout = (sx: number, sy: number) => {
      pts.length = 0
      for (let i = 0; i <= SEGMENTS; i++) {
        const t = i / SEGMENTS
        pts.push(at(anchor.x + (sx - anchor.x) * t, anchor.y + (sy - anchor.y) * t))
      }
    }

    // Catmull-Rom through the rope points, as cubic Béziers.
    const curve = () => {
      let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)]
        const p1 = pts[i]
        const p2 = pts[i + 1]
        const p3 = pts[Math.min(pts.length - 1, i + 2)]
        const c1x = p1.x + (p2.x - p0.x) / 6
        const c1y = p1.y + (p2.y - p0.y) / 6
        const c2x = p2.x - (p3.x - p1.x) / 6
        const c2y = p2.y - (p3.y - p1.y) / 6
        d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
      }
      return d
    }
    const ropeLength = () => {
      let l = 0
      for (let i = 0; i < SEGMENTS; i++) l += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y)
      return l
    }

    const draw = () => {
      const c = pts[SEGMENTS]
      const d = curve()
      // A stretched band gets a little thinner.
      const width = BAND * Math.max(0.6, Math.min(1, Math.sqrt(rope / Math.max(rope, ropeLength()))))
      bandRef.current!.setAttribute('d', d)
      bandRef.current!.style.strokeWidth = `${width.toFixed(1)}px`
      edgeRef.current!.setAttribute('d', d)
      edgeRef.current!.style.strokeWidth = `${(width - 4).toFixed(1)}px`
      const vy = c.y - c.py
      const tiltX = Math.max(-14, Math.min(14, -vy * 0.6))
      const deg = (angle * 180) / Math.PI
      card.style.transformOrigin = `50% ${holeY.toFixed(1)}px`
      card.style.transform = `translate3d(${(c.x - cw / 2).toFixed(1)}px, ${(c.y - holeY).toFixed(1)}px, 0) rotate(${deg.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg)`
      ringRef.current!.setAttribute('transform', `translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${deg.toFixed(2)})`)
    }

    const solve = () => {
      const last = SEGMENTS
      for (let k = 0; k < ITERATIONS; k++) {
        if (dragging) {
          pts[last].x = target.x
          pts[last].y = target.y
        }
        for (let i = 0; i < SEGMENTS; i++) {
          const a = pts[i]
          const b = pts[i + 1]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const d = Math.hypot(dx, dy) || 0.0001
          if (d <= seg) continue // a rope only pulls, it never pushes
          // Hard cap at the rope's full stretch; between rest and the cap, an elastic pull.
          const over = d > seg * STRETCH ? d - seg * STRETCH + (seg * STRETCH - seg) * ELASTIC : (d - seg) * ELASTIC
          const wa = i === 0 ? 0 : 1
          const wb = i + 1 === last ? (dragging ? 0 : 0.35) : 1 // the card is heavier than the band
          const w = wa + wb
          if (!w) continue
          const ux = dx / d
          const uy = dy / d
          a.x += ux * over * (wa / w)
          a.y += uy * over * (wa / w)
          b.x -= ux * over * (wb / w)
          b.y -= uy * over * (wb / w)
        }
      }
    }

    const tick = () => {
      for (let i = 1; i <= SEGMENTS; i++) {
        const p = pts[i]
        const vx = (p.x - p.px) * DAMP
        const vy = (p.y - p.py) * DAMP
        p.px = p.x
        p.py = p.y
        p.x += vx
        p.y += vy + GRAVITY * SUBSTEP * SUBSTEP
      }
      solve()
      // The card turns to follow the end of the rope, on a soft spring.
      const a = pts[SEGMENTS - 1]
      const b = pts[SEGMENTS]
      const follow = Math.max(-0.9, Math.min(0.9, -Math.atan2(b.x - a.x, b.y - a.y)))
      av += (90 * (follow * 0.7 - angle) - 9 * av) * SUBSTEP
      angle += av * SUBSTEP
    }

    let acc = 0
    const step = (now: number) => {
      raf = 0
      const dt = Math.min(0.05, (now - (last || now)) / 1000) || 1 / 60
      last = now
      acc += dt
      while (acc >= SUBSTEP) {
        tick()
        acc -= SUBSTEP
      }
      draw()
      let speed = Math.abs(av) * 20
      for (const p of pts) speed = Math.max(speed, Math.abs(p.x - p.px) + Math.abs(p.y - p.py))
      calm = !dragging && speed < 0.04 ? calm + 1 : 0
      if (calm < 30 && visible) raf = requestAnimationFrame(step)
    }
    let animate = !startAtRest
    const wake = () => {
      if (still) return
      animate = true
      if (raf || !visible) return
      last = 0
      acc = 0
      calm = 0
      raf = requestAnimationFrame(step)
    }

    // The desktop card drops in; on small screens it hangs centered until interacted with.
    measure()
    if (startAtRest) layout(anchor.x, anchor.y + rope)
    else layout(anchor.x + rope * 0.9, anchor.y - rope * 0.15)
    draw()

    // Keep the card inside the window, then inside the rope's reach.
    const reach = (x: number, y: number) => {
      const r = box.getBoundingClientRect()
      const half = Math.max(cw, ch) / 2
      x = Math.max(-r.left + half * 0.55, Math.min(innerWidth - r.left - half * 0.55, x))
      y = Math.max(-r.top + holeY + 4, Math.min(innerHeight - r.top - (ch - holeY) - 4, y))
      const dx = x - anchor.x
      const dy = y - anchor.y
      const d = Math.hypot(dx, dy)
      const max = rope * STRETCH
      if (d > max) {
        x = anchor.x + (dx / d) * max
        y = anchor.y + (dy / d) * max
      }
      return { x, y }
    }

    api.current = {
      grab(cx, cy) {
        const r = box.getBoundingClientRect()
        const c = pts[SEGMENTS]
        grabOff = { x: cx - r.left - c.x, y: cy - r.top - c.y }
      },
      move(cx, cy) {
        const r = box.getBoundingClientRect()
        dragging = true
        target = reach(cx - r.left - grabOff.x, cy - r.top - grabOff.y)
        if (still) {
          const c = pts[SEGMENTS]
          c.x = c.px = target.x
          c.y = c.py = target.y
          solve()
          draw()
        } else wake()
      },
      release(flip) {
        dragging = false
        if (flip) {
          // a little hop when it flips
          const c = pts[SEGMENTS]
          c.py += 4
        }
        if (still) {
          layout(anchor.x, anchor.y + rope)
          draw()
        }
        wake()
      },
    }
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting
      if (visible && animate) wake()
      if (!visible && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    })
    io.observe(box)
    // On resize, re-measure and let it fall back into place.
    let w0 = box.clientWidth
    const ro = new ResizeObserver(() => {
      if (box.clientWidth === w0) return
      w0 = box.clientWidth
      const c = pts[SEGMENTS]
      const dx = c.x - anchor.x
      const dy = c.y - anchor.y
      measure()
      if (animate) layout(anchor.x + dx, anchor.y + dy)
      else layout(anchor.x, anchor.y + rope)
      draw()
      if (animate) wake()
    })
    ro.observe(box)
    return () => {
      io.disconnect()
      ro.disconnect()
      cancelAnimationFrame(raf)
      api.current = null
    }
  }, [])

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0 || drag.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, canTap: true }
    api.current?.grab(e.clientX, e.clientY)
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    if (!d.moved) {
      const dx = e.clientX - d.x
      const dy = e.clientY - d.y
      if (Math.hypot(dx, dy) < 5) return
      d.canTap = false
      if (e.pointerType === 'touch' && Math.abs(dx) <= Math.abs(dy)) return
    }
    d.moved = true
    api.current?.move(e.clientX, e.clientY)
  }
  const endDrag = (e: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    const flip = !cancelled && d.canTap
    if (flip) setFlipped((f) => !f)
    if (flip || d.moved) api.current?.release(flip)
  }

  // The band's print: the label repeated along it.
  const print = label ? Array(12).fill(label.toUpperCase()).join('  •  ') : ''

  return (
    <div ref={boxRef} className="hang">
      <svg className="hang__band" aria-hidden>
        <path ref={bandRef} className="hang__band-base" />
        <path ref={edgeRef} id={pathId} className="hang__band-face" />
        {print && (
          <text className="hang__band-print" dy="3">
            <textPath href={'#' + pathId} startOffset="6">
              {print}
            </textPath>
          </text>
        )}
        <g ref={ringRef} className="hang__ring">
          <rect x="-12" y="-9" width="24" height="12" rx="3" />
          <rect className="hang__ring-shine" x="-9" y="-7" width="18" height="2.5" rx="1.2" />
        </g>
      </svg>
      <span className="hang__clip" aria-hidden />
      <div
        ref={cardRef}
        className="hang__card"
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={alt}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={(e) => endDrag(e)}
        onPointerCancel={(e) => endDrag(e, true)}
        onLostPointerCapture={(e) => endDrag(e, true)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setFlipped((f) => !f))}
      >
        <div className="hang__flip" data-flipped={flipped || undefined}>
          <img className="hang__face" src={front} alt="" width={768} height={1080} fetchPriority="high" draggable={false} />
          <img className="hang__face hang__face--back" src={back} alt="" width={768} height={1080} fetchPriority="low" draggable={false} />
          <span className="hang__hole" aria-hidden />
        </div>
      </div>
    </div>
  )
}
