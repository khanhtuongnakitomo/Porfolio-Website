import { useEffect, useRef, useState } from 'react'
import { sound } from '../sound'
import type { Theme } from '../theme'

export type LoaderRun = { id: number; duration: number; onMid: () => void }

// Light bulb, drawn stroke by stroke in this order.
const BULB_PATHS = [
  // glass
  'M100 20 C 55 20 30 55 30 92 C 30 122 48 140 62 158 C 70 168 72 178 72 190 L 128 190 C 128 178 130 168 138 158 C 152 140 170 122 170 92 C 170 55 145 20 100 20 Z',
  // filament
  'M86 190 L 86 132 L 93 120 L 100 132 L 107 120 L 114 132 L 114 190',
  // screw base
  'M74 202 L 126 202',
  'M76 214 L 124 214',
  'M80 226 L 120 226',
  'M88 238 Q 100 250 112 238',
  // rays
  'M100 -6 L 100 -28',
  'M38 14 L 22 -2',
  'M162 14 L 178 -2',
  'M12 86 L -12 86',
  'M188 86 L 212 86',
]

/** Full-screen loader: a pencil (or, in blueprint mode, a plotter cursor) sketches a light bulb, which then lights up. */
export function Loader({ run, theme, onDone }: { run: LoaderRun; theme: Theme; onDone: () => void }) {
  const pathRefs = useRef<(SVGPathElement | null)[]>([])
  const toolRef = useRef<SVGGElement>(null)
  const pctRef = useRef<HTMLSpanElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const [lit, setLit] = useState(false)
  const [fading, setFading] = useState(false)
  const onMid = useRef(run.onMid)
  onMid.current = run.onMid
  const done = useRef(onDone)
  done.current = onDone

  useEffect(() => {
    setLit(false)
    setFading(false)
    const paths = pathRefs.current.filter(Boolean) as SVGPathElement[]
    const lengths = paths.map((p) => p.getTotalLength())
    const total = lengths.reduce((a, b) => a + b, 0)
    paths.forEach((p, i) => {
      p.style.strokeDasharray = `${lengths[i]}`
      p.style.strokeDashoffset = `${lengths[i]}`
    })
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reduce ? 250 : run.duration
    const withSound = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive
    if (withSound) sound.startSketch()

    const start = performance.now()
    let raf = 0
    const timers: number[] = []
    const frame = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      // ease-in-out so the pencil settles at the end
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
      let drawn = e * total
      let tip: DOMPoint | null = null
      paths.forEach((path, i) => {
        const len = lengths[i]
        const local = Math.max(0, Math.min(len, drawn))
        path.style.strokeDashoffset = `${len - local}`
        if (drawn > 0 && drawn <= len) tip = path.getPointAtLength(local)
        drawn -= len
      })
      if (!tip && paths.length) tip = paths[paths.length - 1].getPointAtLength(lengths[lengths.length - 1])
      if (tip && toolRef.current) toolRef.current.setAttribute('transform', `translate(${(tip as DOMPoint).x} ${(tip as DOMPoint).y})`)
      const pct = Math.round(p * 100)
      if (pctRef.current) pctRef.current.textContent = `${pct}%`
      if (barRef.current) barRef.current.style.width = `${pct}%`
      if (withSound) sound.moveSketch(p < 0.98 ? 1 + Math.sin(now / 60) * 0.6 : 0)

      if (p < 1) {
        raf = requestAnimationFrame(frame)
        return
      }
      if (withSound) sound.stopSketch()
      setLit(true)
      onMid.current()
      timers.push(window.setTimeout(() => setFading(true), reduce ? 50 : 420))
      timers.push(window.setTimeout(() => done.current(), reduce ? 200 : 820))
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      sound.stopSketch()
    }
  }, [run.id, run.duration])

  const digital = theme === 'blueprint'
  const hybrid = theme === 'hybrid'
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className={`pattern pat-dots fixed inset-0 z-[100] grid place-items-center transition-opacity duration-300 ${fading ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      <div className="flex flex-col items-center">
        <svg viewBox="-60 -50 320 320" className="h-[46vmin] max-h-[340px] min-h-[220px] w-auto overflow-visible" aria-hidden>
          <path
            d={BULB_PATHS[0]}
            className="transition-[fill,opacity] duration-500"
            style={{
              fill: lit ? (digital ? 'rgba(125,211,252,0.22)' : 'var(--sticky-yellow)') : 'transparent',
              filter: lit ? (digital ? 'drop-shadow(0 0 22px rgba(125,211,252,0.7))' : 'drop-shadow(0 0 26px rgba(250,204,21,0.75))') : 'none',
            }}
          />
          <g
            fill="none"
            stroke={digital ? 'var(--ink-secondary)' : hybrid ? 'var(--marker-blue)' : 'var(--ink-primary)'}
            strokeWidth={digital ? 2 : 3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={digital ? { filter: 'drop-shadow(0 0 4px rgba(125,211,252,0.6))' } : undefined}
          >
            {BULB_PATHS.map((d, i) => (
              <path
                key={i}
                d={d}
                ref={(el) => {
                  pathRefs.current[i] = el
                }}
                stroke={i >= 6 && !digital ? 'var(--marker-orange)' : undefined}
              />
            ))}
          </g>
          <g ref={toolRef} style={{ opacity: lit ? 0 : 1, transition: 'opacity 0.25s' }}>
            {digital ? (
              // plotter crosshair
              <g stroke="var(--ink-primary)" strokeWidth="1.5" fill="none">
                <circle r="9" />
                <path d="M-18 0 H-5 M5 0 H18 M0 -18 V-5 M0 5 V18" />
                <circle r="1.8" fill="var(--ink-primary)" />
              </g>
            ) : (
              // pencil with its tip at the origin, body pointing up-right
              <g transform="rotate(135) scale(0.62) translate(-232 -12)" stroke="#18181b" strokeWidth="2" strokeLinejoin="round">
                <rect x="1" y="2" width="20" height="20" rx="4" fill="#f9a8d4" />
                <rect x="19" y="2" width="16" height="20" fill="#c4c7cc" />
                <rect x="35" y="2" width="166" height="20" fill="#facc15" />
                <path d="M35 9 H201 M35 15 H201" stroke="#ca8a04" strokeWidth="1.5" />
                <path d="M201 2 L232 12 L201 22 Z" fill="#f5deb3" />
                <path d="M222 8.8 L232 12 L222 15.2 Z" fill="#27272a" />
              </g>
            )}
          </g>
        </svg>

        {digital ? (
          <div className="mt-6 flex flex-col items-center gap-2 font-mono text-xs tracking-[0.25em] text-ink-2">
            <span>{lit ? 'WORKSPACE READY' : 'COMPILING WORKSPACE'}</span>
            <span className="flex items-center gap-3">
              <span className="relative block h-1.5 w-48 border border-ink-2/60">
                <span ref={barRef} className="absolute inset-y-0 left-0 block bg-ink-2" style={{ width: 0 }} />
              </span>
              <span ref={pctRef} className="w-10 tabular-nums">
                0%
              </span>
            </span>
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-center gap-1">
            <span className="font-hand text-3xl text-ink">{lit ? 'got an idea!' : hybrid ? 'sketching + compiling...' : 'sketching an idea...'}</span>
            <span className="flex items-center gap-3 font-mono text-[11px] tracking-widest text-ink-2">
              <span className="relative block h-2 w-40 border-2 border-ink">
                <span ref={barRef} className="absolute inset-y-0 left-0 block bg-ink" style={{ width: 0 }} />
              </span>
              <span ref={pctRef} className="w-10 tabular-nums">
                0%
              </span>
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
