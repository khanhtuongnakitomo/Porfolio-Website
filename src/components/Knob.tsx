import { useEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { playTick } from '../fx/sound'

/** Sweep of the knob: from -135° (value 0) to +135° (value 1), like a real potentiometer. */
const SWEEP = 270

/**
 * A rotary knob you can actually turn: drag it (up or right to turn up), scroll over it, or use the arrow keys.
 * It clicks into `detents` notches; each notch it passes plays a radio-dial tick. Accessible as a slider.
 */
export function Knob({
  value,
  onChange,
  detents,
  label,
  valueText,
  small = false,
}: {
  value: number
  onChange: (v: number) => void
  detents: number
  label: string
  valueText: string
  small?: boolean
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ x: number; y: number; from: number; moved: boolean } | null>(null)
  const step = 1 / detents
  const snap = (v: number) => Math.round(Math.min(1, Math.max(0, v)) / step) * step

  const set = (v: number) => {
    const next = snap(v)
    if (next === value) return
    // One tick per notch passed, a little higher for the small knob.
    playTick(small ? 1.35 : 1)
    onChange(next)
  }

  // Drag to turn, like audio gear: up or right turns it up, down or left turns it down. A plain click does
  // nothing; the knob only moves once the pointer has travelled a few pixels, so a click never jumps it.
  const DEAD_ZONE = 4
  const TRAVEL = 160 // px of drag for the full sweep
  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, from: value, moved: false }
  }
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = d.y - e.clientY
    if (!d.moved && Math.hypot(dx, dy) < DEAD_ZONE) return
    d.moved = true
    set(d.from + (dx + dy) / TRAVEL)
  }
  const onPointerUp = () => {
    drag.current = null
  }
  // The wheel turns the knob instead of scrolling the page (a native, non-passive listener can stop the scroll).
  const setRef = useRef(set)
  setRef.current = set
  const valueRef = useRef(value)
  valueRef.current = value
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      setRef.current(valueRef.current + (e.deltaY < 0 ? step : -step))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [step])
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') set(value + step)
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') set(value - step)
    else if (e.key === 'Home') set(0)
    else if (e.key === 'End') set(1)
    else return
    e.preventDefault()
  }

  return (
    <span className={`knob ${small ? 'knob--small' : ''}`}>
      <button
        ref={ref}
        type="button"
        role="slider"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        aria-valuetext={valueText}
        className="knob__cap"
        style={{ '--turn': `${-SWEEP / 2 + value * SWEEP}deg` } as CSSProperties}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        data-lenis-prevent=""
        onKeyDown={onKeyDown}
      />
      <span className="knob__label" aria-hidden>
        {valueText}
      </span>
    </span>
  )
}
