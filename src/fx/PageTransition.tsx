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

export const COVER_MS = 420
export const HOLD_MS = 380
export const LIFT_MS = 600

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
      {/* key: a new destination mid-transition replays the name's rise. */}
      <div className="page-transition__inner" key={label}>
        <span className="page-transition__mask">
          <span className="page-transition__count">
            {pad(index)} / {pad(total)}
          </span>
        </span>
        <span className="page-transition__mask">
          <span className="page-transition__name">{label}</span>
        </span>
      </div>
      <span className="page-transition__progress" key={`p-${label}`} />
    </div>
  )
}

export const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
