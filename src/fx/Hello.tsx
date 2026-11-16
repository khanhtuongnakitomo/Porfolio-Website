/**
 * First-visit greeting: "hello" written by hand in one cursive line, stroke by stroke, the way a
 * new Mac says hello. Technique and look from the Hello Effect on shadcn.io: each pen stroke is an SVG path
 * with pathLength 1, so a dash of length 1 covers it; the hello-effect-draw keyframes slide that dash home
 * while the stroke fades in (so the round pen tip never shows early). Each stroke has its own start, duration
 * and easing. These are the original component's two strokes, untouched, at its original pace (3.5s).
 *
 * Shown once per browser. When it finishes, the screen is pulled up like a curtain while the word drifts
 * up and fades, and the page underneath plays its entrance (App listens for HELLO_DONE). A click or any key
 * skips straight to the curtain. With reduced motion it is never shown. `?hello` in the URL forces it; the
 * dev FX menu replays it with `showHello()`.
 */
import { useEffect, useState, type AnimationEvent, type CSSProperties } from 'react'

const KEY = 'hello-seen'
const EVENT = 'fx:hello'
/** Fired when the curtain has cleared, so the page can play its entrance. */
export const HELLO_DONE = 'fx:hello-done'
/** How fast it writes: 2 takes half the time. At 1 (the original pace) "hello" takes 3.5s. */
const SPEED = 1
/** After the last stroke lands: how long the word stays, then how long the curtain takes to clear. */
const HOLD_MS = 500
const LIFT_MS = 750

let showing = firstVisit()
/** True while the greeting covers the page (the page holds its entrance until it is gone). */
export const helloShowing = () => showing

type Stroke = { at: number; for: number; ease: 'ease-in-out' | 'ease-out'; d: string }

const VIEWBOX = '0 0 645 222'
const STROKES: Stroke[] = [
  // h: the original Hello Effect stroke 1, untouched
  { at: 0, for: 0.8, ease: 'ease-in-out', d: 'M8.69214 166.553C36.2393 151.239 61.3409 131.548 89.8191 98.0295C109.203 75.1488 119.625 49.0228 120.122 31.0026C120.37 17.6036 113.836 7.43883 101.759 7.43883C88.3598 7.43883 79.9231 17.6036 74.7122 40.9363C69.005 66.5793 64.7866 96.0036 54.1166 190.356' },
  // ello: the original Hello Effect stroke 2, untouched
  { at: 0.7, for: 2.8, ease: 'ease-in-out', d: 'M55.1624 181.135C60.6251 133.114 81.4118 98.0479 107.963 98.0479C123.844 98.0479 133.937 110.703 131.071 128.817C129.457 139.487 127.587 150.405 125.408 163.06C122.869 178.941 130.128 191.348 152.122 191.348C184.197 191.348 219.189 173.523 237.097 145.915C243.198 136.509 245.68 128.073 245.928 119.884C246.176 104.996 237.739 93.8296 222.851 93.8296C203.992 93.8296 189.6 115.17 189.6 142.465C189.6 171.745 205.481 192.341 239.208 192.341C285.066 192.341 335.86 137.292 359.199 75.8585C365.788 58.513 368.26 42.4065 368.26 31.1512C368.26 17.8057 364.042 7.55823 352.131 7.55823C340.469 7.55823 332.777 16.6141 325.829 30.9129C317.688 47.4967 311.667 71.4162 309.203 98.4549C303 166.301 316.896 191.348 349.936 191.348C390 191.348 434.542 135.534 457.286 75.6686C463.803 58.513 466.275 42.4065 466.275 31.1512C466.275 17.8057 462.057 7.55823 450.146 7.55823C438.484 7.55823 430.792 16.6141 423.844 30.9129C415.703 47.4967 409.682 71.4162 407.218 98.4549C401.015 166.301 414.911 191.348 444.416 191.348C473.874 191.348 489.877 165.67 499.471 138.402C508.955 111.447 520.618 94.8221 544.935 94.8221C565.035 94.8221 580.916 109.71 580.916 137.75C580.916 168.768 560.792 192.093 535.362 192.341C512.984 192.589 498.285 174.475 499.774 147.179C501.511 116.907 519.873 94.8221 543.943 94.8221C557.839 94.8221 569.51 100.999 578.682 107.725C603.549 125.866 622.709 114.656 630.047 96.7186' },
]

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
        strokeWidth={14.8883}
        onAnimationEnd={onEnd}
      >
        <title>hello</title>
        {STROKES.map((s, i) => (
          <path key={i} className="hello__stroke" d={s.d} pathLength={1} style={timing(s)} data-last={i === STROKES.length - 1 ? '' : undefined} />
        ))}
      </svg>
    </div>
  )
}
