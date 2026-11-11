import type { ReactNode } from 'react'
import { BrushStroke, type BrushColor } from './Decor'

export function Pins() {
  const p = 'absolute font-mono text-[11px] leading-none text-ink-2 select-none'
  return (
    <>
      <span className={`${p} top-1.5 left-1.5`}>[+]</span>
      <span className={`${p} top-1.5 right-1.5`}>[+]</span>
      <span className={`${p} bottom-1.5 left-1.5`}>[+]</span>
      <span className={`${p} right-1.5 bottom-1.5`}>[+]</span>
    </>
  )
}

const BRUSHES: BrushColor[] = ['orange', 'blue', 'yellow', 'green', 'pink']
const brushFor = (id: string) => BRUSHES[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % BRUSHES.length]

export function SectionLabel({ id, title, note }: { id: string; title: string; note?: string }) {
  return (
    <div className="mb-12 flex flex-wrap items-end gap-x-6 gap-y-2">
      <div>
        <span className="tape-masking relative inline-block h-auto! w-auto! -rotate-2 px-3 py-1 font-mono text-xs tracking-widest text-[#3f3f46]">
          [{id}]
        </span>
        <h2 className="relative isolate mt-2 inline-block text-4xl font-bold tracking-[-0.03em] md:text-5xl">
          <BrushStroke color={brushFor(id)} className="absolute -bottom-1 -left-4 -z-10 h-[62%] w-[calc(100%+40px)]" />
          {title}
          <span aria-hidden className="digital-only absolute -bottom-2 left-0 block h-[3px] w-16 bg-ink-2 shadow-[0_0_12px_#7dd3fc]" />
        </h2>
      </div>
      {note && <p className="-rotate-2 pb-1 font-hand text-2xl text-m-red">{note}</p>}
    </div>
  )
}

export function HandArrow({ className = '', flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 120 60" fill="none" className={`craft ${className}`} style={flip ? { transform: 'scaleX(-1)' } : undefined} aria-hidden>
      <path d="M4 50 C 30 52, 70 44, 108 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M92 12 L 110 12 L 106 30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function HandCircle({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 80" fill="none" preserveAspectRatio="none" className={`craft ${className}`} aria-hidden>
      <path
        d="M18 44 C 14 16, 92 6, 160 10 C 206 14, 214 40, 196 58 C 170 78, 70 78, 30 64 C 10 56, 12 34, 44 22"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Tag({ children, tone }: { children: ReactNode; tone?: 'blue' | 'green' }) {
  const toneCls =
    tone === 'blue' ? 'border-m-blue text-m-blue' : tone === 'green' ? 'border-m-green text-m-green' : 'border-ink text-ink'
  return (
    <span className={`inline-flex items-center border-2 px-2 py-0.5 font-mono text-[11px] font-medium tracking-wide ${toneCls}`}>
      {children}
    </span>
  )
}
