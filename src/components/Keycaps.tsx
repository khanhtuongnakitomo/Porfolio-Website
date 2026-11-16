import type { CSSProperties } from 'react'

/**
 * Keycaps: each nav item is one whole mechanical keycap with its word as the legend.
 * Idea after "Keycaps" (React Bits Pro, which needs a licence); built here from the site's own key material.
 *
 * - The key has a sculpted look: darker side walls (the skirt) around a smaller, dished top.
 * - On load the legend types itself out letter by letter, and the key gives a little press as it does.
 *   `start` offsets the timing so the keys type one after another, like one sentence.
 * - Hover lifts the key; pressing sinks it onto the plate and it springs back with a small overshoot.
 * - `on` latches the key down in the accent colour (the current page).
 */
export function KeyWord({ text, start = 0, on = false }: { text: string; start?: number; on?: boolean }) {
  return (
    <>
      <span className="kw" data-on={on || undefined} style={{ '--t': start } as CSSProperties} aria-hidden>
        <span className="kw__top">
          <span className="kw__legend">
            {[...text].map((ch, i) => (
              <span key={i} className="kw__ch" style={{ '--t': start + i } as CSSProperties}>
                {ch === ' ' ? ' ' : ch}
              </span>
            ))}
          </span>
        </span>
      </span>
      <span className="sr-only">{text}</span>
    </>
  )
}
