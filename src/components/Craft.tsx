import type { CSSProperties, ReactNode } from 'react'

/* Small DIY desk props used to fasten and decorate content. All purely decorative. */

const PIN_COLORS = {
  red: '#e11d48',
  blue: '#2563eb',
  green: '#16a34a',
  yellow: '#eab308',
  orange: '#ea580c',
  black: '#3f3f46',
} as const
export type PinColor = keyof typeof PIN_COLORS

export function PushPin({ color = 'red', className = '', size = 16 }: { color?: PinColor; className?: string; size?: number }) {
  const c = PIN_COLORS[color]
  return (
    <span aria-hidden className={`pushpin pointer-events-none absolute z-10 block ${className}`} style={{ width: size, height: size }}>
      <span
        className="absolute inset-0 rounded-full border-[1.5px] border-[#18181b]"
        style={{
          background: `radial-gradient(circle at 34% 30%, rgba(255,255,255,0.75) 0 ${size * 0.12}px, ${c} ${size * 0.2}px)`,
          boxShadow: '2px 3px 0 rgba(24,24,27,0.35)',
        }}
      />
    </span>
  )
}

export type TapeVariant = 'masking' | 'duct' | 'washi-red' | 'washi-blue' | 'washi-green'

export function Tape({ variant = 'masking', className = '', style }: { variant?: TapeVariant; className?: string; style?: CSSProperties }) {
  return <span aria-hidden className={`craft tape-${variant} pointer-events-none absolute z-10 ${className}`} style={style} />
}

export function PaperClip({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 26 72" fill="none" aria-hidden className={`craft pointer-events-none absolute z-10 h-[72px] w-[26px] ${className}`}>
      <path
        d="M16 20 V50 a4.5 4.5 0 0 1 -9 0 V12 a6.5 6.5 0 0 1 13 0 V54 a8.5 8.5 0 0 1 -17 0 V18"
        stroke="#18181b"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M16 20 V50 a4.5 4.5 0 0 1 -9 0 V12 a6.5 6.5 0 0 1 13 0 V54 a8.5 8.5 0 0 1 -17 0 V18"
        stroke="#c4c7cc"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function BinderClip({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 50" fill="none" aria-hidden className={`craft pointer-events-none absolute z-10 h-[50px] w-16 ${className}`}>
      <path d="M20 28 L13 4 H51 L44 28" stroke="#18181b" strokeWidth="4" strokeLinejoin="round" />
      <path d="M20 28 L13 4 H51 L44 28" stroke="#d4d4d8" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M6 26 H58 L53 46 H11 Z" fill="#27272a" stroke="#18181b" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 31 H52" stroke="#71717a" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function Pencil({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 240 24" aria-hidden className={`craft pointer-events-none ${className}`} style={style}>
      <g stroke="#18181b" strokeWidth="1.5" strokeLinejoin="round">
        <rect x="1" y="2" width="20" height="20" rx="4" fill="#f9a8d4" />
        <rect x="19" y="2" width="16" height="20" fill="#c4c7cc" />
        <path d="M24 2 V22 M30 2 V22" stroke="#71717a" />
        <rect x="35" y="2" width="166" height="20" fill="#facc15" />
        <path d="M35 9 H201 M35 15 H201" stroke="#ca8a04" />
        <path d="M201 2 L232 12 L201 22 Z" fill="#f5deb3" />
        <path d="M222 8.8 L232 12 L222 15.2 Z" fill="#27272a" />
      </g>
      <text x="60" y="15.5" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700" fill="#713f12">
        HB · WORKSHOP
      </text>
    </svg>
  )
}

/** Spiral rings along the top edge of a sketchbook page. */
export function SpiralBinding() {
  return (
    <div aria-hidden className="craft pointer-events-none absolute inset-x-8 -top-4 flex justify-between">
      {Array.from({ length: 22 }, (_, i) => (
        <span key={i} className={`relative h-8 w-3.5 ${i % 2 === 1 ? 'hidden md:block' : ''}`}>
          <span className="absolute bottom-1 left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-[#18181b]/70" />
          <span className="absolute inset-0 rounded-full border-[3px] border-[#18181b] bg-[linear-gradient(90deg,#9ca3af,#f4f4f5,#9ca3af)] [clip-path:inset(0_0_45%_0)]" />
        </span>
      ))}
    </div>
  )
}

/** Three punched holes down the left side of a notebook page. */
export function PunchHoles() {
  return (
    <div aria-hidden className="craft pointer-events-none absolute top-0 bottom-0 left-4 flex flex-col justify-around py-10">
      {[0, 1, 2].map((i) => (
        <span key={i} className="block size-4 rounded-full border-2 border-ink/50 bg-canvas shadow-[inset_1px_2px_2px_rgba(0,0,0,0.25)]" />
      ))}
    </div>
  )
}

const ROSETTE = {
  gold: ['#f59e0b', '#fde68a'],
  silver: ['#a1a1aa', '#f4f4f5'],
  blue: ['#2563eb', '#bfdbfe'],
} as const

export function Rosette({ tone = 'gold', label }: { tone?: keyof typeof ROSETTE; label: string }) {
  const [main, light] = ROSETTE[tone]
  const pts = Array.from({ length: 32 }, (_, i) => {
    const a = (i / 32) * Math.PI * 2
    const r = i % 2 ? 26 : 30
    return `${32 + r * Math.cos(a)},${32 + r * Math.sin(a)}`
  }).join(' ')
  return (
    <>
    <div className="digital-only grid size-16 shrink-0 place-items-center border border-ink-2 font-mono text-xs font-bold text-ink-2 [clip-path:polygon(25%_0,75%_0,100%_50%,75%_100%,25%_100%,0_50%)]">
      {label}
    </div>
    <svg viewBox="0 0 64 92" className="craft h-[92px] w-16 shrink-0" aria-hidden>
      <g stroke="#18181b" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M20 46 L10 90 L21 82 L29 90 L32 50 Z" fill={main} />
        <path d="M44 46 L54 90 L43 82 L35 90 L32 50 Z" fill={main} />
        <polygon points={pts} fill={main} />
        <circle cx="32" cy="32" r="19" fill={light} />
      </g>
      <text x="32" y="36" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#18181b">
        {label}
      </text>
    </svg>
    </>
  )
}

export function PostageStamp({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`postage drop-shadow-[2px_3px_0_rgba(24,24,27,0.35)] ${className}`}>
      <div className="h-full w-full border border-[#18181b]/40 bg-white p-1">{children}</div>
    </div>
  )
}

export function Ruler({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`ruler relative h-9 border-2 border-[#18181b] ${className}`}>
      {Array.from({ length: 30 }, (_, i) => (
        <span key={i} className="absolute top-[15px] font-mono text-[9px] text-[#18181b]" style={{ left: i * 50 + 3 }}>
          {i}
        </span>
      ))}
    </div>
  )
}
