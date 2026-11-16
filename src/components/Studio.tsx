/**
 * Studio layer objects (DESIGN-Update.md §18). Objects are tactile; the type inside them stays flat.
 * Rule of thumb: only add an object when it says something about the person (ID card, disks, toolbox).
 */
import type { CSSProperties } from 'react'
import { siClaude, siGo, siNodedotjs, siPostgresql, siReact, siRedis, siTypescript, type SimpleIcon } from 'simple-icons'
import { Link } from '../router'
import { PROFILE, TECH, type Project } from '../data'

/* ---------- Open-to-work switch (a status, not a control) ---------- */

function Switch({ on }: { on: boolean }) {
  return (
    <span className="sk-switch shrink-0" data-on={on || undefined} aria-hidden>
      <span className="sk-switch__knob" />
    </span>
  )
}

/* ---------- ID card on a lanyard: the hero object ---------- */

export function IdCard() {
  const { availability } = PROFILE
  return (
    <figure className="sk-id" aria-label={`${PROFILE.name}, ${PROFILE.role}, ${PROFILE.location}`}>
      <span className="sk-id__strap" aria-hidden />
      <span className="sk-id__clip" aria-hidden />
      <div className="sk-id__card">
        <div className="sk-id__head">
          <span className="text-[15px] font-bold">{PROFILE.city}</span>
          <span className="data text-[#625e5e]">Building since {PROFILE.since}</span>
        </div>
        <div className="grid grid-cols-[132px_1fr] gap-5 max-[380px]:grid-cols-1">
          <div className="sk-id__photo">
            {PROFILE.photo ? (
              <img src={PROFILE.photo} alt={`Portrait of ${PROFILE.name}`} />
            ) : (
              <span aria-hidden className="font-display text-[44px] font-semibold tracking-[-0.03em] [font-stretch:62%]">
                {PROFILE.initials}
              </span>
            )}
          </div>
          <div className="flex min-w-0 flex-col">
            <p className="sk-id__name">{PROFILE.name}</p>
            <p className="mt-2 text-[16px] leading-snug font-medium">{PROFILE.role}</p>
            <dl className="mt-auto space-y-1 pt-4 text-[14px] leading-snug text-[#4f4c4c]">
              <div>
                <dt className="sr-only">Based in</dt>
                <dd>{PROFILE.location}</dd>
              </div>
              <div>
                <dt className="sr-only">Speaks</dt>
                <dd>{PROFILE.languages.join(', ')}</dd>
              </div>
            </dl>
          </div>
        </div>
        <figcaption className="sk-id__foot">
          <Switch on={availability.open} />
          <span className="text-[15px] font-semibold">{availability.open ? availability.text : 'Not looking right now'}</span>
        </figcaption>
      </div>
    </figure>
  )
}

/* ---------- Floppy disk project cards ---------- */

const TILTS = [-2, -0.5, 1.5]
const DROPS = [0, 6, 14]

export function FloppyDisk({ p, i, featured }: { p: Project; i: number; featured?: boolean }) {
  return (
    <Link
      to="/projects"
      section={p.id}
      aria-label={`${p.name}: ${p.tagline}`}
      className={`sk-disk ${featured ? 'sk-disk--feature' : ''}`}
      style={{ '--tilt': `${TILTS[i % 3]}deg`, '--drop': `${DROPS[i % 3]}px` } as CSSProperties}
    >
      <span className="sk-disk__body" aria-hidden />
      <span className="sk-disk__shutter" aria-hidden>
        <span className="sk-disk__slot" />
      </span>
      <span className="sk-disk__notch" aria-hidden />
      <span className={`sk-disk__label ${featured ? 'sk-disk__label--ruled' : ''}`}>
        <span className="stamp block text-[#625e5e]">
          {p.year} · {p.prize ? p.prize.result : p.status}
        </span>
        <span className="sk-disk__title mt-2.5 block">{p.name}</span>
        <span className="mt-1.5 block text-[16px] leading-snug text-[#4f4c4c]">{p.tagline}</span>
        <span className="mt-auto block text-[14px] font-medium text-[#625e5e]">{p.stack.slice(0, 3).join(', ')}</span>
      </span>
    </Link>
  )
}

/* ---------- Sticker lid: the toolbox (logos only; the named stack is on About and in each case study) ---------- */

const LOGOS: Record<string, SimpleIcon> = {
  TypeScript: siTypescript,
  React: siReact,
  'Node.js': siNodedotjs,
  Go: siGo,
  Postgres: siPostgresql,
  Redis: siRedis,
  Claude: siClaude,
}
const STICKER_SHAPES = ['rect', 'circle', 'rect', 'circle', 'rect', 'pill', 'circle', 'rect', 'pill'] as const
const TILT = [-8, 3, -4, 5, -2, 4, -6, 2, -3]

/** Each sticker is printed in the tool's own colours: background, then the logo colour. */
const BRAND: Record<string, { bg: string; ink: string }> = {
  TypeScript: { bg: '#3178C6', ink: '#ffffff' },
  React: { bg: '#20232A', ink: '#61DAFB' },
  'Node.js': { bg: '#5FA04E', ink: '#ffffff' },
  Go: { bg: '#00ADD8', ink: '#ffffff' },
  Postgres: { bg: '#336791', ink: '#ffffff' },
  Redis: { bg: '#FF4438', ink: '#ffffff' },
  AWS: { bg: '#232F3E', ink: '#FF9900' },
  Claude: { bg: '#D97757', ink: '#ffffff' },
}

function StickerMark({ name }: { name: string }) {
  const icon = LOGOS[name]
  if (!icon) {
    // No free logo (AWS's was withdrawn from Simple Icons): a lowercase wordmark stands in.
    return (
      <span aria-hidden className="sk-sticker__word">
        {name.toLowerCase()}
      </span>
    )
  }
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="sk-sticker__logo" fill="currentColor">
      <path d={icon.path} />
    </svg>
  )
}

export function StickerLid() {
  return (
    <div className="sk-lid">
      <ul aria-label="Tools I use most" className="relative z-[1] flex flex-wrap items-center justify-center gap-x-5 gap-y-6">
        {TECH.map((t, i) => (
          <li
            key={t}
            title={t}
            className={`sk-sticker sk-sticker--${STICKER_SHAPES[i % STICKER_SHAPES.length]}`}
            style={{ '--tilt': `${TILT[i % TILT.length]}deg`, '--brand': BRAND[t]?.bg, '--ink': BRAND[t]?.ink } as CSSProperties}
          >
            <StickerMark name={t} />
            <span className="sr-only">{t}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
