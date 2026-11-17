/**
 * First-visit greeting: "Jack", the nickname, written by hand stroke by stroke, the way a new Mac says
 * hello. Technique from the Hello Effect on shadcn.io: each pen stroke is an SVG path with pathLength 1, so
 * a dash of length 1 covers it; the hello-effect-draw keyframes slide that dash home while the stroke fades
 * in (so the round pen tip never shows early). Each stroke has its own start, duration and easing.
 *
 * The letters are the same "Jack" as the page-transition signature (components/Jack.tsx), split into their
 * seven pen strokes (J: top loop, then stem; a; c: hook, then bowl; k: tall loop, then arm and leg). Each
 * stroke's time follows its length, so the pen moves at an even pace; the word takes about 2.85s.
 *
 * Shown once per browser. When it finishes, the screen is pulled up like a curtain while the word drifts
 * up and fades, and the page underneath plays its entrance (App listens for HELLO_DONE). A click or any key
 * skips straight to the curtain. With reduced motion it is never shown. `?hello` in the URL forces it; the
 * dev FX menu replays it with `showHello()`.
 */
import { useEffect, useState, type AnimationEvent, type CSSProperties } from 'react'
import { JACK_STROKES } from '../components/Jack'

const KEY = 'hello-seen'
const EVENT = 'fx:hello'
/** Fired when the curtain has cleared, so the page can play its entrance. */
export const HELLO_DONE = 'fx:hello-done'
/** How fast it writes: 2 takes half the time. At 1, "Jack" takes about 2.85s. */
const SPEED = 1
/** After the last stroke lands: how long the word stays, then how long the curtain takes to clear. */
const HOLD_MS = 500
const LIFT_MS = 750

let showing = firstVisit()
/** True while the greeting covers the page (the page holds its entrance until it is gone). */
export const helloShowing = () => showing

type Stroke = { at: number; for: number; ease: 'ease-in-out' | 'ease-out'; d: string }

const VIEWBOX = '40 0 430 250'
/** The Jack letters split at each "M" into single pen strokes, in writing order. */
const PEN_STROKES = JACK_STROKES.flatMap((d) => d.split(/(?=M)/).map((p) => p.trim()))
/** When each pen stroke starts and how long it takes (seconds), by its length, with a small overlap where the pen moves on. */
const TIMING: Omit<Stroke, 'd'>[] = [
  { at: 0, for: 0.45, ease: 'ease-in-out' }, // J: entry flick and top loop
  { at: 0.38, for: 0.62, ease: 'ease-in-out' }, // J: stem and descender loop, running into the a
  { at: 0.95, for: 0.7, ease: 'ease-in-out' }, // a
  { at: 1.6, for: 0.2, ease: 'ease-out' }, // c: hook
  { at: 1.75, for: 0.28, ease: 'ease-in-out' }, // c: bowl
  { at: 2.0, for: 0.52, ease: 'ease-in-out' }, // k: tall loop
  { at: 2.48, for: 0.37, ease: 'ease-out' }, // k: arm and leg
]
// If the letters change shape and gain or lose a stroke, fall back to an even pace rather than break.
const STROKES: Stroke[] = PEN_STROKES.map((d, i) => ({ ...(TIMING[i] ?? { at: i * 0.4, for: 0.45, ease: 'ease-in-out' }), d }))

const timing = (s: Stroke) =>
  ({
    '--hello-effect-delay': `${Math.round((s.at * 1000) / SPEED)}ms`,
    '--hello-effect-duration': `${Math.round((s.for * 1000) / SPEED)}ms`,
    '--hello-effect-ease': s.ease,
  }) as CSSProperties

export function showHello() {
  window.dispatchEvent(new Event(EVENT))
}

function firstVisit() {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
  if (new URLSearchParams(location.search).has('hello')) return true
  try {
    return !localStorage.getItem(KEY)
  } catch {
    return false
  }
}

export function Hello() {
  const [take, setTake] = useState<number | null>(() => (showing ? 0 : null))
  const [leaving, setLeaving] = useState(false)

  // Replays from the dev menu: a new take remounts the drawing from its first stroke.
  useEffect(() => {
    const replay = () => {
      showing = true
      setLeaving(false)
      setTake((t) => (t ?? 0) + 1)
    }
    window.addEventListener(EVENT, replay)
    return () => window.removeEventListener(EVENT, replay)
  }, [])

  useEffect(() => {
    if (take === null) return
    try {
      localStorage.setItem(KEY, '1')
    } catch {
      /* private mode: it may show again next visit */
    }
    // Skipping goes straight to the curtain rather than cutting to the page.
    const skip = () => setLeaving(true)
    window.addEventListener('keydown', skip)
    return () => window.removeEventListener('keydown', skip)
  }, [take])

  // Curtain up, then hand over to the page.
  useEffect(() => {
    if (!leaving) return
    const t = setTimeout(() => {
      showing = false
      setTake(null)
      window.dispatchEvent(new Event(HELLO_DONE))
    }, LIFT_MS)
    return () => clearTimeout(t)
  }, [leaving])

  if (take === null) return null

  const onEnd = (e: AnimationEvent<SVGSVGElement>) => {
    if ((e.target as SVGElement).dataset.last !== undefined) setTimeout(() => setLeaving(true), HOLD_MS)
  }

  return (
    <div className="hello" data-leaving={leaving || undefined} data-dev-ui="" onClick={() => setLeaving(true)} role="presentation">
      <svg
        key={take}
        className="hello__word"
        viewBox={VIEWBOX}
        role="img"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={12.5}
        onAnimationEnd={onEnd}
      >
        <title>Jack</title>
        {STROKES.map((s, i) => (
          <path key={i} className="hello__stroke" d={s.d} pathLength={1} style={timing(s)} data-last={i === STROKES.length - 1 ? '' : undefined} />
        ))}
      </svg>
    </div>
  )
}
