/**
 * Studio layer objects (DESIGN-Update.md §18.6). Rendered only when the Studio style is on.
 * Objects are tactile; the type inside them stays flat Concrete Editorial.
 */
import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from '../router'
import { PROFILE, STEPS, TECH, type Project } from '../data'

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Types `text` once at 28ms/char (§18.7). Reduced motion shows it all at once. */
function useTypewriter(text: string) {
  const [n, setN] = useState(() => (reducedMotion() ? text.length : 0))
  useEffect(() => {
    if (reducedMotion()) return setN(text.length)
    setN(0)
    let i = 0
    const t = window.setInterval(() => {
      i += 1
      setN(i)
      if (i >= text.length) window.clearInterval(t)
    }, 28)
    return () => window.clearInterval(t)
  }, [text])
  return text.slice(0, n)
}

/* ---------- Knob (decorative) ---------- */

function Knob({ label, value, angle }: { label: string; value: string; angle: number }) {
  return (
    <div className="flex flex-col items-center gap-2.5" aria-hidden>
      <span className="sk-knob" style={{ '--angle': `${angle}deg` } as CSSProperties} />
      <span className="stamp text-ink-2">
        {label} {value}
      </span>
    </div>
  )
}

/* ---------- AI console: the one hero device ---------- */

export function AiConsole({ p }: { p: Project }) {
  const prompt = `> what does ${p.name.toLowerCase()} do?`
  const answer = `${p.summary.split('. ')[0]}.\n${p.outcome}`
  const typed = useTypewriter(`${prompt}\n${answer}`)
  return (
    <div className="sk-device">
      <div className="mb-4 flex items-center justify-between">
        <p className="stamp text-ink-2">AI CONSOLE · {p.name}</p>
        <span className="sk-led" aria-hidden />
      </div>
      <div className="sk-bezel">
        <div className="sk-screen h-[230px]">
          {/* Plain copy for screen readers; the typed glow text is decoration (§18.9). */}
          <p className="sr-only">
            Prompt: what does {p.name} do? Answer: {answer}
          </p>
          <pre aria-hidden className="relative z-[1] font-mono text-[14px] leading-[1.6] whitespace-pre-wrap md:text-[15px]">
            {typed}
            <span className="sk-caret">▍</span>
          </pre>
        </div>
      </div>
      <div className="mt-6 flex items-end justify-between gap-4">
        <div className="flex gap-6">
          <Knob label="TEMP" value="0.2" angle={-70} />
          <Knob label="TOP-P" value="0.9" angle={60} />
        </div>
        <Link to="/work" section={p.id} className="sk-run" aria-label={`Run: open the ${p.name} case study`}>
          <span className="stamp">RUN</span>
          <span aria-hidden className="text-[22px] leading-none">▶</span>
        </Link>
      </div>
    </div>
  )
}

/* ---------- Open-to-work switch (status, not a control) ---------- */

export function OpenToWork() {
  return (
    <p className="flex items-center gap-3">
      <span className="sk-switch" data-on aria-hidden>
        <span className="sk-switch__knob" />
      </span>
      <span className="stamp text-stamp">OPEN TO WORK · {PROFILE.available.replace(/^Available /i, '')}</span>
    </p>
  )
}

/* ---------- Floppy disk project cards ---------- */

const TILTS = [-3, -1, 2]
const DROPS = [0, 6, 20]

export function FloppyDisk({ p, i, featured }: { p: Project; i: number; featured?: boolean }) {
  return (
    <Link
      to="/work"
      section={p.id}
      aria-label={p.name}
      className={`sk-disk ${featured ? 'sk-disk--feature' : ''}`}
      style={{ '--tilt': `${TILTS[i % 3]}deg`, '--drop': `${DROPS[i % 3]}px` } as CSSProperties}
    >
      <span className="sk-disk__body" aria-hidden />
      <span className="sk-disk__shutter" aria-hidden>
        <span className="sk-disk__slot" />
      </span>
      <span className="sk-disk__notch" aria-hidden />
      <span className={`sk-disk__label ${featured ? 'sk-disk__label--ruled' : ''}`}>
        <span className="stamp block text-[#666262]">
          {featured ? `FEATURED · ${p.year}` : `${p.id.replace('SCH_', 'PRJ-')} · ${p.status}`}
        </span>
        <span className="sk-disk__title mt-2.5 block">{p.name}</span>
        <span className="mt-1.5 block text-[15px] leading-snug text-[#4f4c4c]">{p.tagline}</span>
        {featured ? (
          <span className="tag mt-auto self-start">{p.stack.slice(0, 3).join(' · ')}</span>
        ) : (
          <span className="stamp mt-auto block text-[#666262]">
            {p.stack.slice(0, 2).join(' · ')} · {p.year}
          </span>
        )}
      </span>
    </Link>
  )
}

/* ---------- Shortcut chord: the process as keys ---------- */

export function ShortcutChord() {
  return (
    <ol aria-label="Process, as a keyboard shortcut" className="sk-chord">
      {STEPS.map((s, i) => (
        <li key={s.n} className="contents">
          {i > 0 && (
            <span aria-hidden className="sk-chord__plus">
              +
            </span>
          )}
          <span className={`sk-chord__key ${s.ai ? 'is-ai' : ''}`}>
            <span className="stamp">{s.n}</span>
            <span className="sk-chord__word">{s.title}</span>
            {s.ai && <span className="sr-only"> (AI step)</span>}
          </span>
        </li>
      ))}
    </ol>
  )
}

/* ---------- Sticker lid: the toolbox ---------- */

const STICKER_SHAPES = ['pill', 'circle', 'rect', 'serif', 'rect', 'pill', 'circle', 'pill', 'rect'] as const
const STICKER_TONES = ['light', 'ink', 'light', 'light', 'ink', 'light', 'ink', 'light', 'light'] as const
const TILT = [-8, 3, -4, 5, -2, 4, -6, 2, -3]

export function StickerLid() {
  // The AI tool gets the accent sticker (it is the AI highlight).
  const tones = TECH.map((t, i) => (t === 'Claude' ? 'accent' : STICKER_TONES[i % STICKER_TONES.length]))
  return (
    <div className="sk-lid">
      <ul aria-label="Tools I use" className="relative z-[1] flex flex-wrap items-center justify-center gap-x-5 gap-y-6">
        {TECH.map((t, i) => (
          <li
            key={t}
            className={`sk-sticker sk-sticker--${STICKER_SHAPES[i % STICKER_SHAPES.length]} sk-sticker--${tones[i]}`}
            style={{ '--tilt': `${TILT[i % TILT.length]}deg` } as CSSProperties}
          >
            {t}
          </li>
        ))}
      </ul>
      <span className="stamp absolute bottom-4 left-1/2 -translate-x-1/2 text-[var(--lid-text)]" aria-hidden>
        TOOLBOX · {TECH.length} STICKERS
      </span>
    </div>
  )
}
