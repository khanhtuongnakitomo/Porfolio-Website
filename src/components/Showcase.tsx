import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Code2, Globe, PenLine, Sparkles } from 'lucide-react'
import { Link, type Path } from '../router'
import { sound } from '../sound'
import { useTool } from '../tool-context'
import { Draggable } from './Draggable'
import { HandArrow, HandCircle, SectionLabel, Tag } from './Bits'
import { BinderClip, Pencil, PushPin, Rosette, Tape, type PinColor, type TapeVariant } from './Craft'
import { Chip, CircuitTrace, CoffeeRing, Doodle, NeonSign, PaintSplatter, Tablet } from './Decor'
import { AWARDS, CERTIFICATES, PROFILE, SIDE_PROJECTS, SKILLS, SOFT_SKILLS } from '../data'

/* ---------- Photo ---------- */

function PhotoPlaceholder({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className="photo-ph relative grid h-full w-full place-items-center overflow-hidden bg-[#ece7de] text-[#71717a]"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-x-0 bottom-0 h-[85%] w-full" fill="none" aria-hidden>
        <circle cx="50" cy="38" r="17" fill="#d9d3c7" stroke="currentColor" strokeWidth="2" />
        <path d="M16 100 C 18 72, 34 62, 50 62 C 66 62, 82 72, 84 100 Z" fill="#d9d3c7" stroke="currentColor" strokeWidth="2" />
      </svg>
      {!compact && (
        <span className="absolute top-4 left-1/2 -translate-x-1/2 border border-current bg-[#ece7de] px-2 py-0.5 font-mono text-[10px] tracking-widest whitespace-nowrap">
          YOUR PHOTO HERE
        </span>
      )}
    </div>
  )
}

export function Photo({ compact = false }: { compact?: boolean }) {
  return PROFILE.photo ? (
    <img src={PROFILE.photo} alt={`Portrait of ${PROFILE.name}`} className="h-full w-full object-cover" draggable={false} />
  ) : (
    <PhotoPlaceholder compact={compact} />
  )
}

function Polaroid({ className = '' }: { className?: string }) {
  return (
    <figure className={`polaroid relative border-2 border-[#18181b] bg-white p-3 pb-14 shadow-[5px_6px_0_rgba(24,24,27,0.85)] ${className}`}>
      <PushPin color="red" size={20} className="-top-2.5 left-1/2 -translate-x-1/2" />
      <div className="aspect-[4/5] w-full overflow-hidden border-2 border-[#18181b]">
        <Photo />
      </div>
      <figcaption className="absolute inset-x-0 bottom-3 text-center font-hand text-3xl text-[#18181b]">{PROFILE.photoCaption}</figcaption>
      <Tape variant="duct" className="-right-6 -bottom-2 -rotate-[38deg]" />
    </figure>
  )
}

/* ---------- Intro / About (first section) ---------- */

export function Intro() {
  const { setTool } = useTool()
  const stats = [
    [`${PROFILE.years}`, 'years building'],
    [PROFILE.shipped, 'products shipped'],
    [String(AWARDS.length), 'awards won'],
    [String(CERTIFICATES.length), 'certifications'],
  ]
  return (
    <section id="top" className="relative mx-auto max-w-6xl scroll-mt-28 px-5 pt-14 pb-24 md:pt-20">
      <CoffeeRing className="absolute top-4 left-[52%] hidden size-32 rotate-12 lg:block" />
      <Doodle kind="star" className="absolute top-[150px] left-[200px] hidden size-9 rotate-12 text-m-orange/60 sm:block" />
      <Doodle kind="squiggle" className="absolute bottom-10 left-[44%] hidden h-10 w-24 lg:block" />
      <CircuitTrace className="absolute top-10 -left-36 hidden h-80 w-52 xl:block" />
      <CircuitTrace flip className="absolute -right-40 bottom-0 hidden h-80 w-52 xl:block" />
      <div className="grid items-start gap-x-16 gap-y-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <span className="tape-masking relative inline-block h-auto! w-auto! -rotate-1 px-3 py-1 font-mono text-xs tracking-widest text-[#3f3f46]">
            [BLK_01] ABOUT ME · {PROFILE.location.toUpperCase()}
          </span>
          <p className="mt-6 -rotate-2 font-hand text-3xl text-m-red">Hi, I'm</p>
          <h1 className="mt-1 text-6xl leading-[0.92] font-bold tracking-[-0.04em] sm:text-7xl md:text-8xl">
            <span className="marker-underline">{PROFILE.name}</span>
          </h1>
          <p className="mt-6 max-w-2xl text-2xl leading-snug font-medium tracking-[-0.02em] md:text-[28px]">
            {PROFILE.role} who builds software block by block, with AI as the{' '}
            <span className="relative inline-block whitespace-nowrap text-m-blue">
              power tool
              <HandCircle className="pointer-events-none absolute -inset-x-4 -inset-y-3 h-[calc(100%+24px)] w-[calc(100%+32px)] text-m-blue/70" />
            </span>{' '}
            on my bench.
          </p>
          <div className="mt-6 max-w-xl space-y-3 text-[17px] leading-relaxed text-ink-2">
            {PROFILE.bio.map((b, i) => (
              <p key={i}>{b}</p>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link to="/projects" className="btn-ink inline-flex items-center gap-2 bg-m-blue px-5 py-3 text-[15px] font-bold text-white">
              See my projects <ArrowDown size={16} />
            </Link>
            <button
              onClick={() => {
                sound.tick()
                setTool('draw')
              }}
              className="btn-ink inline-flex items-center gap-2 bg-surface px-5 py-3 text-[15px] font-bold"
            >
              <PenLine size={16} /> Grab a marker <span className="font-mono text-xs text-ink-2">(P)</span>
            </button>
          </div>

          {/* Stats on a single solid card held by washi tape */}
          <div className="paper relative mt-14">
            <Tape variant="washi-red" className="-top-3 left-8 -rotate-3" />
            <Tape variant="washi-red" className="-top-3 right-8 rotate-3" />
            <p className="border-b-2 border-m-red px-5 pt-4 pb-1.5 font-hand text-xl leading-6 text-m-red">quick facts</p>
            <div className="grid grid-cols-2 sm:grid-cols-4">
              {stats.map(([n, l], i) => (
                <div
                  key={l}
                  className={`px-5 py-4 ${i % 2 ? 'border-l-2 border-ink/15' : ''} ${i === 2 ? 'border-t-2 border-ink/15 sm:border-t-0 sm:border-l-2' : ''} ${i === 3 ? 'border-t-2 sm:border-t-0' : ''}`}
                >
                  <p className="text-4xl leading-none font-bold tracking-[-0.04em]">{n}</p>
                  <p className="mt-2 font-mono text-[10px] tracking-widest text-ink-2 uppercase">{l}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-xs tracking-wider">
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-m-green" />
              <span className="text-m-green">AVAILABLE</span>
              <span className="text-ink-2">from Aug 2025</span>
            </span>
            <span className="flex flex-wrap items-center gap-2">
              <Globe size={14} className="text-ink-2" />
              {PROFILE.languages.map((l) => (
                <Tag key={l}>{l.toUpperCase()}</Tag>
              ))}
            </span>
          </div>
          <NeonSign text="open for work" className="mt-16 hidden w-fit sm:block" />
        </div>

        <div className="relative mx-auto w-full max-w-sm pt-4">
          <Polaroid className="-rotate-2" />
          <button
            onClick={() => sound.stamp()}
            aria-label="Stamp"
            className="stamp absolute bottom-6 -left-6 z-10 cursor-pointer"
          >
            <span className="block rotate-[-10deg] border-[3px] border-m-orange bg-surface/80 px-3 py-1 font-mono text-sm font-bold tracking-widest text-m-orange">
              HAND-CRAFTED
            </span>
          </button>
          <div className="craft pointer-events-none absolute right-2 -bottom-16 flex items-end gap-1 text-m-red">
            <HandArrow className="h-10 w-16 rotate-[200deg]" />
            <span className="rotate-[-4deg] font-hand text-2xl">hi, that's me</span>
          </div>
          <Pencil className="absolute -bottom-32 -left-4 hidden h-6 w-60 rotate-[-8deg] sm:block" />
          <PaintSplatter className="absolute -top-14 right-2 size-20" color="#2563eb" />
          <Tablet className="absolute -bottom-44 -left-10 hidden w-60 sm:block" />
          <Draggable className="sticky-note absolute -top-6 -left-8 w-40 bg-s-yellow p-3 sm:-left-16" rotate={-5} style={{ zIndex: 5 }}>
            <p className="font-hand text-xl leading-6">Press P and circle something you like!</p>
          </Draggable>
          <Draggable className="sticky-note absolute top-1/2 -right-6 w-32 bg-s-blue p-2.5 sm:-right-14" rotate={6} style={{ zIndex: 5 }}>
            <p className="font-hand text-lg leading-5">Psst, you can drag me.</p>
          </Draggable>
        </div>
      </div>
    </section>
  )
}

/** "Explore all" footer used under each overview preview. */
export function Explore({ to, section, shown, total, label }: { to: Path; section?: string; shown: number; total: number; label: string }) {
  return (
    <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t-2 border-ink/15 pt-6">
      <span className="font-mono text-xs tracking-widest text-ink-2">
        SHOWING {shown} OF {total}
      </span>
      <Link to={to} section={section} className="btn-ink inline-flex items-center gap-2 bg-surface px-5 py-3 text-[15px] font-bold">
        Explore all {label} <ArrowRight size={16} />
      </Link>
    </div>
  )
}

/* ---------- Side projects: ruled index cards pinned with push pins ---------- */

const CARD_PINS: PinColor[] = ['blue', 'red', 'green', 'yellow', 'orange', 'black']

export function SideProjects() {
  return (
    <div className="mt-28">
      <div className="mb-10 flex flex-wrap items-end gap-x-6 gap-y-1">
        <h3 className="text-3xl font-bold tracking-[-0.03em]">From the sketchbook</h3>
        <p className="-rotate-1 font-hand text-2xl text-m-red">smaller builds & experiments</p>
      </div>
      <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {SIDE_PROJECTS.map((p, i) => (
          <article
            key={p.id}
            className="index-card relative flex flex-col px-5 pt-3 pb-5"
          >
            <PushPin color={CARD_PINS[i % CARD_PINS.length]} className="-top-2 left-1/2 -translate-x-1/2" />
            <div className="flex h-[26px] items-center justify-between font-mono text-[11px] tracking-widest text-ink-2">
              <span>{p.id}</span>
              <span>{p.year}</span>
            </div>
            <h4 className="mt-3 text-xl leading-6 font-bold tracking-[-0.03em]">{p.name}</h4>
            <p className="mt-1 flex-1 font-hand text-[22px] leading-6 text-ink-2">{p.desc}</p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </div>
              <div className="flex gap-1">
                {p.code && (
                  <a href={p.code} aria-label={`${p.name} source code`} className="grid size-8 place-items-center border-2 border-ink bg-surface hover:bg-ink hover:text-canvas">
                    <Code2 size={15} />
                  </a>
                )}
                {p.live && (
                  <a href={p.live} aria-label={`${p.name} live site`} className="grid size-8 place-items-center border-2 border-ink bg-surface hover:bg-ink hover:text-canvas">
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

/* ---------- Skills: graph paper sheets held by binder clips ---------- */

function LevelBlocks({ level, ai }: { level: number; ai?: boolean }) {
  return (
    <span className="flex gap-1" aria-label={`Level ${level} of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={`h-3.5 w-5 border-2 border-ink ${i < level ? (ai ? 'bg-m-blue' : 'bg-ink') : 'bg-surface'}`} />
      ))}
    </span>
  )
}

export function Skills({ preview = false }: { preview?: boolean }) {
  const all = SKILLS.flatMap((g) => g.skills.map((sk) => ({ ...sk, ai: g.ai, group: g.title })))
  if (preview) {
    const top = [...all].sort((x, y) => y.level - x.level).slice(0, 8)
    return (
      <section id="skills" className="relative mx-auto max-w-6xl scroll-mt-28 px-5 py-24">
        <SectionLabel id="BLK_04" title="Skills" note="the sharpest tools on the bench" />
        <PaintSplatter className="absolute top-16 right-10 hidden size-24 md:block" color="#16a34a" />
        <Chip className="absolute top-20 right-12 hidden md:block" label="SKL-08" />
        <div className="graph-sheet relative p-6 pt-9 md:p-8 md:pt-10">
          <BinderClip className="-top-7 left-1/2 -translate-x-1/2" />
          <ul className="grid gap-x-12 gap-y-3.5 md:grid-cols-2">
            {top.map((sk) => (
              <li key={sk.name} className="flex items-center justify-between gap-4">
                <span>
                  <span className="text-[15px] font-medium">{sk.name}</span>
                  <span className="ml-2 font-mono text-[10px] tracking-widest text-ink-2 uppercase">{sk.group}</span>
                </span>
                <LevelBlocks level={sk.level} ai={sk.ai} />
              </li>
            ))}
          </ul>
        </div>
        <Explore to="/skills" shown={top.length} total={all.length + SOFT_SKILLS.length} label="skills" />
      </section>
    )
  }
  return (
    <section id="skills" className="mx-auto max-w-6xl scroll-mt-28 px-5 py-16">
      <SectionLabel id="BLK_04" title="Skills" note="measured block by block" />
      <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
        {SKILLS.map((g) => (
          <div key={g.id} className="graph-sheet relative p-6 pt-8">
            <BinderClip className="-top-7 left-1/2 -translate-x-1/2" />
            <div className="mb-5 flex items-center justify-between border-b-2 border-ink pb-3">
              <h3 className="flex items-center gap-2 text-xl font-bold tracking-[-0.03em]">
                {g.ai && <Sparkles size={17} className="text-m-blue" />}
                {g.title}
              </h3>
              <span className="font-mono text-[11px] tracking-widest text-ink-2">[{g.id}]</span>
            </div>
            <ul className="space-y-3">
              {g.skills.map((sk) => (
                <li key={sk.name} className="flex items-center justify-between gap-4">
                  <span className="text-[15px] font-medium">{sk.name}</span>
                  <span className="flex items-center gap-3">
                    <LevelBlocks level={sk.level} ai={g.ai} />
                    <span className="w-9 text-right font-mono text-[11px] text-ink-2">{sk.level}/5</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-16 flex flex-wrap items-center gap-5">
        <p className="font-mono text-xs tracking-widest text-ink-2">ALSO ON THE BENCH →</p>
        {SOFT_SKILLS.map((sk, i) => (
          <Draggable
            key={sk}
            className={`sticky-note px-4 py-2 ${['bg-s-yellow', 'bg-s-orange', 'bg-s-blue'][i % 3]}`}
            rotate={[-3, 2, -1.5, 3][i % 4]}
          >
            <span className="font-hand text-2xl">{sk}</span>
          </Draggable>
        ))}
      </div>
    </section>
  )
}

/* ---------- Awards: rosette ribbons pinned to kraft cards ---------- */

function rosetteFor(place: string): { tone: 'gold' | 'silver' | 'blue'; label: string } {
  if (place.startsWith('2')) return { tone: 'silver', label: '2ND' }
  if (place.startsWith('1')) return { tone: 'gold', label: '1ST' }
  if (place === 'WINNER') return { tone: 'gold', label: 'WIN' }
  return { tone: 'blue', label: 'MVP' }
}

export function Awards({ preview = false }: { preview?: boolean }) {
  const list = preview ? AWARDS.slice(0, 2) : AWARDS
  return (
    <section id="awards" className={`relative mx-auto max-w-6xl scroll-mt-28 px-5 ${preview ? 'py-24' : 'py-16'}`}>
      <SectionLabel id="BLK_05" title="Awards" note="pinned to the wall of fame" />
      <Doodle kind="star" className="absolute top-20 right-16 hidden size-14 rotate-12 text-[#eab308]/70 md:block" />
      <Doodle kind="star" className="absolute top-36 right-36 hidden size-8 -rotate-12 text-[#eab308]/60 md:block" />
      <Chip className="absolute top-20 right-12 hidden md:block" label="AWD-04" />
      <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2">
        {list.map((a, i) => {
          const r = rosetteFor(a.place)
          return (
            <article
              key={a.title}
              className="paper relative flex gap-5 p-6 pl-4"
              style={{ rotate: `${[-0.7, 0.6, 0.5, -0.6][i % 4]}deg` }}
            >
              <PushPin color={(['yellow', 'blue', 'green', 'red'] as PinColor[])[i % 4]} className="-top-2 left-9" />
              <div className="-mt-9">
                <Rosette tone={r.tone} label={r.label} />
              </div>
              <div className="min-w-0 flex-1 pr-14">
                <p className="font-mono text-[11px] tracking-widest text-ink-2">
                  {a.year} · {a.org.toUpperCase()}
                </p>
                <h3 className="mt-1.5 text-xl leading-tight font-bold tracking-[-0.03em]">{a.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{a.detail}</p>
              </div>
              <span
                className="absolute top-5 right-5 border-[3px] border-m-orange px-2 py-0.5 font-mono text-[11px] font-bold tracking-widest text-m-orange"
                style={{ rotate: `${[8, -6, 10, -8][i % 4]}deg` }}
              >
                {a.place}
              </span>
            </article>
          )
        })}
      </div>
      {preview && <Explore to="/credentials" section="awards" shown={list.length} total={AWARDS.length} label="awards" />}
    </section>
  )
}

/* ---------- Certificates: framed certificates hung with washi tape ---------- */

const CERT_TAPES: TapeVariant[] = ['washi-blue', 'washi-green', 'washi-red', 'masking']

export function Certificates({ preview = false }: { preview?: boolean }) {
  const list = preview ? CERTIFICATES.slice(0, 3) : CERTIFICATES
  return (
    <section id="certificates" className={`relative mx-auto max-w-6xl scroll-mt-28 px-5 ${preview ? 'py-24' : 'py-16'}`}>
      <SectionLabel id="BLK_06" title="Certificates" note="all verifiable, click to check" />
      <CoffeeRing className="absolute top-14 right-10 hidden size-28 -rotate-12 md:block" />
      <CircuitTrace flip className="absolute top-4 -right-36 hidden h-72 w-48 xl:block" />
      <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c, i) => (
          <article key={c.credentialId} className="paper relative p-2" style={{ rotate: `${[-0.6, 0.5, -0.3][i % 3]}deg` }}>
            <Tape variant={CERT_TAPES[i % CERT_TAPES.length]} className="-top-3 -left-5 w-20 -rotate-[32deg]" />
            <Tape variant={CERT_TAPES[i % CERT_TAPES.length]} className="-top-3 -right-5 w-20 rotate-[32deg]" />
            <div className="flex h-full flex-col border-[3px] border-double border-ink/50 p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="font-mono text-[10px] tracking-[0.2em] text-ink-2">
                  CERTIFICATE OF
                  <br />
                  COMPLETION
                </p>
                <div className="grid size-14 shrink-0 rotate-[-10deg] place-items-center rounded-full border-[3px] border-double border-m-green font-mono text-[11px] font-bold text-m-green">
                  {c.seal}
                </div>
              </div>
              <h3 className="mt-3 text-lg leading-snug font-bold tracking-[-0.02em]">{c.title}</h3>
              <p className="mt-1 text-sm font-medium text-m-blue">{c.issuer}</p>
              <dl className="mt-5 flex-1 space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between gap-2 border-b border-ink/20 pb-1.5">
                  <dt className="text-ink-2">ISSUED</dt>
                  <dd>{c.issued}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-2">ID</dt>
                  <dd className="truncate">{c.credentialId}</dd>
                </div>
              </dl>
              <div className="mt-5 flex items-end justify-between">
                <a
                  href={c.url}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-wider text-m-green underline decoration-2 underline-offset-4"
                >
                  <BadgeCheck size={14} /> VERIFY
                </a>
                <span className="font-hand text-xl text-ink-2">signed ~ {PROFILE.initials}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
      {preview && <Explore to="/credentials" section="certificates" shown={list.length} total={CERTIFICATES.length} label="certificates" />}
    </section>
  )
}
