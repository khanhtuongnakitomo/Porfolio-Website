import type { CSSProperties } from 'react'

/* Decorative margin art. `craft` items show only in paper mode; `digital-only` items only in blueprint mode. */

type P = { className?: string; style?: CSSProperties }

/* ---------------- Paper ---------------- */

const BRUSH = {
  orange: 'rgba(234, 88, 12, 0.32)',
  blue: 'rgba(37, 99, 235, 0.22)',
  yellow: 'rgba(250, 204, 21, 0.55)',
  green: 'rgba(22, 163, 74, 0.22)',
  pink: 'rgba(225, 29, 72, 0.2)',
}
export type BrushColor = keyof typeof BRUSH

/** Dry-brush paint stroke, sized to sit behind a heading. */
export function BrushStroke({ color = 'orange', className = '', style }: P & { color?: BrushColor }) {
  const c = BRUSH[color]
  return (
    <svg viewBox="0 0 320 60" preserveAspectRatio="none" aria-hidden className={`craft pointer-events-none ${className}`} style={style}>
      <path d="M6 34 C 40 14, 120 18, 200 14 C 262 11, 300 18, 316 28 C 304 44, 226 48, 150 46 C 88 45, 32 50, 8 44 C 2 41, 2 37, 6 34 Z" fill={c} />
      <path d="M20 24 C 90 18, 180 19, 290 20" stroke={c} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M30 51 C 110 49, 200 50, 280 47" stroke={c} strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function CoffeeRing({ className = '', style }: P) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden className={`craft pointer-events-none ${className}`} style={style}>
      <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(120,72,30,0.2)" strokeWidth="7" />
      <circle cx="61" cy="59" r="41" fill="none" stroke="rgba(120,72,30,0.14)" strokeWidth="2" />
      <path d="M100 76 C 108 80, 110 90, 104 96" fill="none" stroke="rgba(120,72,30,0.18)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="104" cy="101" r="3" fill="rgba(120,72,30,0.18)" />
    </svg>
  )
}

export function PaintSplatter({ className = '', color = '#ea580c' }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={`craft pointer-events-none ${className}`}>
      <g fill={color} opacity="0.45">
        <path d="M50 30 C 62 28, 72 38, 70 50 C 69 62, 58 70, 47 68 C 34 66, 28 54, 32 43 C 35 35, 42 31, 50 30 Z" />
        <circle cx="80" cy="30" r="5" />
        <circle cx="22" cy="72" r="4" />
        <circle cx="78" cy="74" r="3" />
        <circle cx="18" cy="30" r="2.5" />
        <circle cx="88" cy="52" r="2" />
      </g>
    </svg>
  )
}

const DOODLES = {
  star: 'M50 10 L60 40 L92 40 L66 58 L76 90 L50 70 L24 90 L34 58 L8 40 L40 40 Z',
  spiral: 'M50 50 m0 0 c4 -4 10 0 8 6 c-2 8 -14 8 -16 0 c-3 -12 10 -18 20 -12 c14 8 8 28 -8 28 c-18 0 -26 -22 -14 -34 c14 -14 40 -6 40 16',
  squiggle: 'M6 60 C 18 30, 30 30, 38 60 C 46 90, 58 90, 66 60 C 74 30, 86 30, 94 60',
  bolt: 'M58 6 L26 54 L50 54 L40 94 L76 40 L52 40 Z',
  bulb: 'M50 14 C 30 14 20 30 20 44 C 20 58 32 64 36 74 L64 74 C 68 64 80 58 80 44 C 80 30 70 14 50 14 Z M38 82 L62 82 M42 90 L58 90',
}
export function Doodle({ kind, className = '', style }: P & { kind: keyof typeof DOODLES }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={`craft pointer-events-none text-ink-2/45 ${className}`} style={style}>
      <path d={DOODLES[kind]} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* ---------------- Digital ---------------- */

/** Static neon tube sign. */
export function NeonSign({ text, color = '#f472b6', className = '', style }: P & { text: string; color?: string }) {
  return (
    <div aria-hidden className={`hud-dark digital-only pointer-events-none relative ${className}`} style={style}>
      <span className="absolute -top-8 left-6 h-8 w-px bg-ink-2/50" />
      <span className="absolute -top-8 right-6 h-8 w-px bg-ink-2/50" />
      <div
        className="rounded-2xl border-2 bg-[#06182a]/80 px-6 py-2.5"
        style={{ borderColor: color, boxShadow: `0 0 6px ${color}, 0 0 22px ${color}66, inset 0 0 14px ${color}55` }}
      >
        <span
          className="block whitespace-nowrap text-white"
          style={{ fontFamily: 'Caveat, cursive', fontSize: 36, lineHeight: 1, textShadow: `0 0 3px #fff, 0 0 10px ${color}, 0 0 24px ${color}, 0 0 44px ${color}` }}
        >
          {text}
        </span>
      </div>
    </div>
  )
}

/** Tablet showing a small engineering dashboard. */
export function Tablet({ className = '', style }: P) {
  const bars = [38, 62, 45, 80, 56, 92, 70]
  return (
    <div aria-hidden className={`hud-dark digital-only pointer-events-none ${className}`} style={style}>
      <div className="rounded-[22px] border border-ink-2/60 bg-[#04121f] p-2.5 shadow-[0_0_40px_rgba(56,189,248,0.18)]">
        <div className="relative overflow-hidden rounded-[14px] border border-ink-2/30 bg-[#082036] p-3.5 font-mono text-[9px] text-ink-2">
          <div className="flex items-center justify-between border-b border-ink-2/25 pb-2">
            <span className="tracking-widest">BUILD // 2025.06</span>
            <span className="flex items-center gap-1 text-m-green">
              <span className="size-1.5 rounded-full bg-m-green" /> PASS
            </span>
          </div>
          <div className="mt-3 flex h-16 items-end gap-1.5">
            {bars.map((h, i) => (
              <span key={i} className="flex-1 bg-ink-2/70" style={{ height: `${h}%`, opacity: 0.45 + i * 0.08 }} />
            ))}
          </div>
          <svg viewBox="0 0 100 24" className="mt-3 h-6 w-full" preserveAspectRatio="none">
            <polyline points="0,18 12,14 24,16 36,8 48,11 60,5 72,9 84,3 100,6" fill="none" stroke="#7dd3fc" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
            {[
              ['P95', '140ms'],
              ['UPTIME', '99.98'],
              ['TESTS', '1,240'],
            ].map(([k, v]) => (
              <div key={k} className="border border-ink-2/25 py-1">
                <div className="opacity-60">{k}</div>
                <div className="text-[11px] text-ink">{v}</div>
              </div>
            ))}
          </div>
        </div>
        <span className="mx-auto mt-1.5 block size-1.5 rounded-full bg-ink-2/40" />
      </div>
    </div>
  )
}

/** PCB-style traces with solder nodes. */
export function CircuitTrace({ className = '', style, flip = false }: P & { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 200 300"
      aria-hidden
      className={`circuit digital-only pointer-events-none ${className}`}
      style={{ ...style, transform: flip ? 'scaleX(-1)' : undefined }}
    >
      <g fill="none" stroke="rgba(125,211,252,0.45)" strokeWidth="1.5">
        <path d="M0 40 H60 L90 70 V140 L120 170 H200" />
        <path d="M0 90 H40 L70 120 V220 L100 250 H160" />
        <path d="M0 160 H24 L48 184 V300" />
        <path d="M200 60 H150 L130 80 V120" />
      </g>
      <g fill="#0b253c" stroke="#7dd3fc" strokeWidth="1.5">
        {[
          [60, 40],
          [90, 140],
          [200, 170],
          [40, 90],
          [70, 220],
          [160, 250],
          [24, 160],
          [130, 120],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4" />
        ))}
      </g>
    </svg>
  )
}

/** Oscilloscope readout panel. */
export function Oscilloscope({ className = '', style }: P) {
  return (
    <div aria-hidden className={`hud-dark digital-only pointer-events-none border border-ink-2/40 bg-[#06182a]/80 p-3 font-mono text-[9px] tracking-widest text-ink-2 ${className}`} style={style}>
      <div className="flex justify-between">
        <span>SIGNAL // CH1</span>
        <span>60Hz</span>
      </div>
      <svg viewBox="0 0 160 50" className="mt-2 h-12 w-full">
        <g stroke="rgba(125,211,252,0.15)" strokeWidth="1">
          {[0, 40, 80, 120, 160].map((x) => (
            <path key={x} d={`M${x} 0 V50`} />
          ))}
          <path d="M0 25 H160" />
        </g>
        <path d="M0 25 C 10 5, 20 5, 30 25 S 50 45, 60 25 S 80 5, 90 25 S 110 45, 120 25 S 140 5, 160 25" fill="none" stroke="#7dd3fc" strokeWidth="1.8" style={{ filter: 'drop-shadow(0 0 3px #7dd3fc)' }} />
      </svg>
    </div>
  )
}

export function Chip({ className = '', label = 'AI-01' }: P & { label?: string }) {
  return (
    <div aria-hidden className={`hud-dark digital-only pointer-events-none relative size-24 ${className}`}>
      {[0, 1, 2, 3].map((i) => (
        <span key={`t${i}`} className="absolute -top-2 h-2 w-0.5 bg-ink-2/60" style={{ left: 18 + i * 18 }} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <span key={`b${i}`} className="absolute -bottom-2 h-2 w-0.5 bg-ink-2/60" style={{ left: 18 + i * 18 }} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <span key={`l${i}`} className="absolute -left-2 h-0.5 w-2 bg-ink-2/60" style={{ top: 18 + i * 18 }} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <span key={`r${i}`} className="absolute -right-2 h-0.5 w-2 bg-ink-2/60" style={{ top: 18 + i * 18 }} />
      ))}
      <div className="grid size-full place-items-center border border-ink-2/70 bg-[#06182a] font-mono text-[10px] tracking-widest text-ink-2 shadow-[0_0_18px_rgba(56,189,248,0.25)]">
        {label}
      </div>
    </div>
  )
}
