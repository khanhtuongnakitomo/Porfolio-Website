/**
 * Page transition: the screen shown while moving between pages (About, Projects, Journey, Life).
 *
 * 1. Cover (COVER_MS): a panel in the inverse colour rises from the bottom edge over the old page. The new
 *    page's number and name rise out of a line, and a thin accent line starts filling along the bottom.
 * 2. Hold (HOLD_MS): the new page is swapped in underneath while the name stays readable and the line
 *    finishes filling.
 * 3. Lift (LIFT_MS): the panel is pulled up off the top, like the greeting's curtain, uncovering the new
 *    page as its headline reveal plays.
 *
 * App drives the phases (it holds the old page until the cover is closed). Not used on the first load,
 * while the greeting shows, or under prefers-reduced-motion: there the page simply switches.
 */
import type { CSSProperties } from 'react'
import { Jack } from '../components/Jack'

export const COVER_MS = 300
export const HOLD_MS = 90
export const LIFT_MS = 420

export type TransitionPhase = 'cover' | 'lift'

export function PageTransition({ label, index, total, phase }: { label: string; index: number; total: number; phase: TransitionPhase }) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    <div
      className="page-transition"
      data-phase={phase}
      data-dev-ui=""
      aria-hidden="true"
      style={{ '--pt-cover': `${COVER_MS}ms`, '--pt-hold': `${HOLD_MS}ms`, '--pt-lift': `${LIFT_MS}ms` } as CSSProperties}
    >
      {/* A sheet of notebook paper: ruled lines, a margin, punch holes; the signature and the page name on it. */}
      <div className="pt-sheet">
        <span className="pt-holes" />
        {/* key: a new destination mid-transition replays the writing. */}
        <div className="pt-body" key={label}>
          <Jack className="pt-jack" title="" />
          <div className="pt-meta">
            <span className="pt-count">
              {pad(index)} / {pad(total)}
            </span>
            <span className="pt-name">{label}</span>
            <svg className="pt-underline" viewBox="0 0 300 24" preserveAspectRatio="none">
              <path d="M4 14C60 6 120 20 180 12S270 8 296 14" pathLength={1} />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Window event sent when the transition screen has lifted off the new page. */
export const TRANSITION_DONE = 'fx:transition-done'
/** True while the transition screen covers the page. */
export const transitionShowing = () => !!document.querySelector('.page-transition')

/**
 * Run heavy work (like starting a WebGL view) after the page has settled: once any transition has lifted,
 * in idle time, one job at a time with a short gap, so no single frame is blocked for long.
 */
let queue: Promise<void> = Promise.resolve()
export function whenSettled(job: () => void): () => void {
  let cancelled = false
  const settled = () =>
    new Promise<void>((done) => {
      if (!transitionShowing()) return done()
      window.addEventListener(TRANSITION_DONE, () => done(), { once: true })
    })
  const idle = () =>
    new Promise<void>((done) => {
      if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(() => done(), { timeout: 2000 })
      else window.setTimeout(done, 300)
    })
  queue = queue
    .then(settled)
    .then(idle)
    .then(() => {
      if (!cancelled) job()
      return new Promise<void>((done) => window.setTimeout(done, 120))
    })
  return () => {
    cancelled = true
  }
}

export const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
