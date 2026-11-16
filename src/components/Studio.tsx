/**
 * Studio layer objects (DESIGN-Update.md §18). Objects are tactile; the type inside them stays flat.
 * Rule of thumb: only add an object when it says something about the person (ID card, disks, toolbox).
 */
import type { CSSProperties } from 'react'
import {
  siDocker,
  siExpress,
  siFastapi,
  siFirebase,
  siGit,
  siGooglecloud,
  siJavascript,
  siLanggraph,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siNvidia,
  siOnnx,
  siOpencv,
  siPostgresql,
  siPython,
  siPytorch,
  siQdrant,
  siReact,
  siRedis,
  siTypescript,
  siYolo,
  type SimpleIcon,
} from 'simple-icons'
import { Link } from '../router'
import { PROFILE, SKILLS, type Project } from '../data'
import { fill, useT } from '../i18n'
import { Shot } from './Media'

/* ---------- Floppy disk project cards ---------- */

const TILTS = [-2, -0.5, 1.5]
const DROPS = [0, 6, 14]
const TAPE_TILT = [-3, 2, -1.5]

/**
 * The label is the project's picture. A strip of yellow tape across it carries the name,
 * and a gold rosette in the corner shows the prize when there is one.
 */
export function FloppyDisk({ p, i, featured }: { p: Project; i: number; featured?: boolean }) {
  return (
    <Link
      to="/projects"
      section={p.id}
      aria-label={`${p.name}: ${p.tagline}${p.prize ? `. ${p.prize.result}, ${p.prize.event}` : ''}`}
      className={`sk-disk ${featured ? 'sk-disk--feature' : ''}`}
      style={{ '--tilt': `${TILTS[i % 3]}deg`, '--drop': `${DROPS[i % 3]}px`, '--tape': `${TAPE_TILT[i % 3]}deg` } as CSSProperties}
    >
      <span className="sk-disk__body" aria-hidden />
      <span className="sk-disk__shutter" aria-hidden>
        <span className="sk-disk__slot" />
      </span>
      <span className="sk-disk__notch" aria-hidden />
      <span className="sk-disk__label" aria-hidden>
        <Shot src={p.image} alt={p.name} label={useT().work.screenshotSoon} />
      </span>
      <span className="sk-tape" aria-hidden>
        <span className="sk-tape__name">{p.name}</span>
        <span className="sk-tape__line">{p.tagline}</span>
      </span>
      {p.prize ? (
        <span className="sk-rosette" aria-hidden title={`${p.prize.result}, ${p.prize.event}`}>
          {/* Only the part before the comma fits on the rosette; the full prize is in the aria-label. */}
          <span className={`sk-rosette__result ${p.prize.result.split(',')[0].length > 9 ? 'sk-rosette__result--long' : ''}`}>
            {p.prize.result.split(',')[0]}
          </span>
          <span className="sk-rosette__year">{p.prize.year}</span>
        </span>
      ) : (
        <span className="sk-disk__status" aria-hidden>
          {p.year} · {p.status}
        </span>
      )}
    </Link>
  )
}

/* ---------- Skill shelf: four labelled groups, each tool with its logo ---------- */

const LOGOS: Record<string, SimpleIcon> = {
  Python: siPython,
  TypeScript: siTypescript,
  JavaScript: siJavascript,
  FastAPI: siFastapi,
  'Node.js': siNodedotjs,
  Express: siExpress,
  MongoDB: siMongodb,
  PostgreSQL: siPostgresql,
  Redis: siRedis,
  Qdrant: siQdrant,
  PyTorch: siPytorch,
  YOLO: siYolo,
  ONNX: siOnnx,
  LangGraph: siLanggraph,
  OpenCV: siOpencv,
  NVIDIA: siNvidia,
  React: siReact,
  'Next.js': siNextdotjs,
  Docker: siDocker,
  Git: siGit,
  Firebase: siFirebase,
  'Google Cloud': siGooglecloud,
}

/** Very dark brand colours vanish on the dark theme, so those logos take the text colour instead. */
function logoColor(hex: string) {
  const n = parseInt(hex, 16)
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return lum < 0.2 ? 'currentColor' : `#${hex}`
}

function ToolMark({ name }: { name: string }) {
  const icon = LOGOS[name]
  if (!icon) {
    return (
      <span aria-hidden className="sk-tool__mono">
        {name.slice(0, 2)}
      </span>
    )
  }
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="sk-tool__logo" style={{ color: logoColor(icon.hex) }} fill="currentColor">
      <path d={icon.path} />
    </svg>
  )
}

export function SkillShelf() {
  return (
    <div className="sk-shelf">
      {SKILLS.map((g, gi) => (
        <section key={g.title} className="sk-shelf__group" aria-labelledby={`skill-g${gi}`}>
          <header className="sk-shelf__head">
            <h3 id={`skill-g${gi}`} className="sk-shelf__title">
              {g.title}
            </h3>
            <p className="text-[14px] text-ink-2">{g.note}</p>
          </header>
          <ul className="sk-shelf__tools">
            {g.items.map((t) => (
              <li key={t} className="sk-tool">
                <ToolMark name={t} />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
