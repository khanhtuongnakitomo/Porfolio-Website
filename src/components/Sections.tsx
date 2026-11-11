import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Cpu, Layers, Mail, PenLine, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { MODES, type Theme } from '../theme'
import { Link, type Path } from '../router'
import { HandArrow, HandCircle, SectionLabel } from './Bits'
import { sound, toggleSound, useSoundEnabled } from '../sound'
import { SchematicCard } from './Schematic'
import { LOG, PROFILE, PROJECTS, SIDE_PROJECTS } from '../data'

const SIDE_COUNT = SIDE_PROJECTS.length
import { Explore, Photo, SideProjects } from './Showcase'
import { useTool } from '../tool-context'
import { PaperClip, Pencil, PostageStamp, PunchHoles, PushPin, Ruler, Tape, type PinColor } from './Craft'
import { Chip, CircuitTrace, CoffeeRing, Doodle, NeonSign, Oscilloscope } from './Decor'

function useCoords() {
  const [c, setC] = useState({ x: 0, y: 0 })
  useEffect(() => {
    const move = (e: PointerEvent) => setC({ x: Math.round(e.clientX + window.scrollX), y: Math.round(e.clientY + window.scrollY) })
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return c
}

const pad = (n: number) => String(n).padStart(4, '0')

/* ---------- Header: a cork board with pinned notes as navigation ---------- */

type NoteKind = 'sticky' | 'notebook' | 'folder' | 'graph' | 'index' | 'tag' | 'envelope'
type NavItem = { label: string; to: Path; section?: string; kind: NoteKind; pin: PinColor; rot: number }
const NAV: NavItem[] = [
  { label: 'About', to: '/', kind: 'sticky', pin: 'red', rot: -3 },
  { label: 'Projects', to: '/projects', kind: 'folder', pin: 'green', rot: 2 },
  { label: 'Skills', to: '/skills', kind: 'graph', pin: 'orange', rot: -1.5 },
  { label: 'Credentials', to: '/credentials', kind: 'tag', pin: 'black', rot: 2 },
  { label: 'Contact', to: '/', section: 'contact', kind: 'envelope', pin: 'red', rot: -2.5 },
]

const NOTE_STYLE: Record<NoteKind, { className: string; style?: CSSProperties }> = {
  sticky: { className: 'bg-[#fef08a] border-2 border-[#18181b] font-hand text-[22px]' },
  notebook: { className: 'bg-white border-2 border-l-[6px] border-[#18181b] border-l-[#f43f5e] font-hand text-[22px]' },
  folder: { className: 'bg-[#ecd29e] border-2 border-[#18181b] rounded-t-lg font-mono text-[12px] font-bold tracking-wider uppercase' },
  graph: { className: 'bg-[#dbeafe] border-2 border-[#18181b] font-mono text-[12px] tracking-wider uppercase' },
  index: { className: 'bg-white border-2 border-t-[5px] border-[#18181b] border-t-[#f43f5e] text-[14px] font-bold tracking-[-0.01em]' },
  tag: {
    className: 'bg-[#cfa877] font-mono text-[12px] font-bold tracking-wider uppercase pl-6',
    style: { clipPath: 'polygon(12px 0, 100% 0, 100% 100%, 12px 100%, 0 50%)' },
  },
  envelope: { className: 'bg-white border-2 border-[#18181b] font-hand text-[22px]' },
}

function NavNote({ item, active }: { item: NavItem; active: boolean }) {
  const s = NOTE_STYLE[item.kind]
  return (
    <Link
      to={item.to}
      section={item.section}
      onClick={() => sound.flip()}
      aria-current={active ? 'page' : undefined}
      className="group relative block shrink-0"
      style={{ rotate: `${active ? 0 : item.rot}deg` }}
    >
      <PushPin color={item.pin} size={13} className="-top-1.5 left-1/2 -translate-x-1/2" />
      <span
        className={`relative flex h-10 items-center px-3.5 whitespace-nowrap text-[#18181b] shadow-[2px_3px_0_rgba(24,24,27,0.45)] group-hover:shadow-[3px_5px_0_rgba(24,24,27,0.5)] ${s.className}`}
        style={s.style}
      >
        {item.kind === 'tag' && <span className="absolute top-1/2 left-3 size-2 -translate-y-1/2 rounded-full border-2 border-[#18181b] bg-[var(--cork)]" />}
        {item.kind === 'envelope' && (
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
            <path d="M0 0 L50 22 L100 0" fill="none" stroke="#a1a1aa" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
        )}
        <span className="relative">{item.label}</span>
      </span>
      {active && <HandCircle className="pointer-events-none absolute -inset-x-3 -inset-y-2.5 h-[calc(100%+20px)] w-[calc(100%+24px)] text-m-red" />}
    </Link>
  )
}

/** Small hand-built slide switch. State changes instantly, no animation. */
function Switch({
  checked,
  onChange,
  label,
  left,
  right,
}: {
  checked: boolean
  onChange: () => void
  label: string
  left: ReactNode
  right: ReactNode
}) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} title={label} onClick={onChange} className="group flex items-center gap-1.5 text-[#18181b]">
      <span className={checked ? 'opacity-35' : ''}>{left}</span>
      <span className={`relative block h-[18px] w-[34px] rounded-full border-2 border-[#18181b] ${checked ? 'bg-[#2563eb]' : 'bg-[#e4e4e7]'}`}>
        <span
          className={`absolute top-1/2 block size-3 -translate-y-1/2 rounded-full border-2 border-[#18181b] bg-white ${checked ? 'right-[2px]' : 'left-[2px]'}`}
        />
      </span>
      <span className={checked ? '' : 'opacity-35'}>{right}</span>
    </button>
  )
}

const MODE_ICONS = { paper: PenLine, hybrid: Layers, blueprint: Cpu }

/** Three-way mode picker: Paper, Hybrid, Digital. */
function ModePicker({ theme, onPick, look }: { theme: Theme; onPick: (t: Theme) => void; look: 'card' | 'mono' }) {
  return (
    <div role="radiogroup" aria-label="Site mode" className={look === 'card' ? 'flex border-2 border-[#18181b]' : 'flex border border-ink-2/60'}>
      {MODES.map((m, i) => {
        const Icon = MODE_ICONS[m.id]
        const on = theme === m.id
        return (
          <button
            key={m.id}
            role="radio"
            aria-checked={on}
            aria-label={`${m.label} mode`}
            title={`${m.label} mode`}
            onClick={() => {
              if (on) return
              sound.unroll()
              onPick(m.id)
            }}
            className={
              look === 'card'
                ? `grid h-[22px] w-7 place-items-center ${i > 0 ? 'border-l-2 border-[#18181b]' : ''} ${on ? 'bg-[#18181b] text-white' : 'text-[#18181b] hover:bg-[#18181b]/10'}`
                : `flex h-8 items-center gap-1.5 px-2.5 ${i > 0 ? 'border-l border-ink-2/60' : ''} ${on ? 'bg-ink-2/20 text-ink' : 'text-ink-2 hover:bg-ink-2/10'}`
            }
          >
            <Icon size={13} />
            {look === 'mono' && <span className="hidden lg:inline">{m.short}</span>}
          </button>
        )
      })}
    </div>
  )
}

/** Pinned control card on the cork board: sound switch and mode picker. */
function ControlCard({ theme, onSetTheme }: { theme: Theme; onSetTheme: (t: Theme) => void }) {
  const soundOn = useSoundEnabled()
  return (
    <div className="relative shrink-0 border-2 border-[#18181b] bg-white px-3 pt-2.5 pb-2 shadow-[2px_3px_0_rgba(24,24,27,0.45)]">
      <PushPin color="black" size={12} className="-top-1.5 left-1/2 -translate-x-1/2" />
      <div className="flex items-center gap-3">
        <div className="flex flex-col items-center gap-0.5">
          <Switch
            checked={soundOn}
            onChange={toggleSound}
            label={soundOn ? 'Sound on: click to mute' : 'Sound off: click to turn on'}
            left={<VolumeX size={13} />}
            right={<Volume2 size={13} />}
          />
          <span className="font-mono text-[8px] leading-none tracking-[0.2em] text-[#52525b]">SOUND</span>
        </div>
        <span className="h-7 w-0.5 bg-[#18181b]/15" />
        <div className="flex flex-col items-center gap-0.5">
          <ModePicker theme={theme} onPick={onSetTheme} look="card" />
          <span className="font-mono text-[8px] leading-none tracking-[0.2em] text-[#52525b]">MODE · {MODES.find((m) => m.id === theme)?.short}</span>
        </div>
      </div>
    </div>
  )
}

/** Live cursor coordinates, tucked into the bottom-left corner of the board. */
export function Coordinates() {
  const { x, y } = useCoords()
  return (
    <div aria-hidden className="pointer-events-none fixed bottom-5 left-5 z-50 hidden border-2 border-ink bg-surface px-2.5 py-1.5 font-mono text-[11px] text-ink-2 tabular-nums xl:block">
      X: {pad(x)} | Y: {pad(y)}
    </div>
  )
}

export function Header({ theme, onSetTheme, path }: { theme: Theme; onSetTheme: (t: Theme) => void; path: Path }) {
  const isActive = (n: NavItem) => !n.section && n.to === path
  if (theme !== 'paper') return <DigitalHeader theme={theme} onSetTheme={onSetTheme} path={path} />
  return (
    <header className="cork sticky top-0 z-20 border-b-[6px] border-[var(--frame)] shadow-[0_3px_0_var(--ink-primary)]">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4">
        <Link to="/" onClick={() => sound.flip()} className="relative flex shrink-0 items-center gap-2 py-3" aria-label={`${PROFILE.name}, back to overview`}>
          <span className="relative block -rotate-3 border-2 border-[#18181b] bg-white p-1 pb-2.5 shadow-[2px_3px_0_rgba(24,24,27,0.45)]">
            <PushPin color="blue" size={12} className="-top-1.5 left-1/2 -translate-x-1/2" />
            <span className="block size-9 overflow-hidden border border-[#18181b]">
              <Photo compact />
            </span>
          </span>
          <span className="tape-masking relative hidden h-auto! w-auto! rotate-2 px-3 py-1 font-hand text-[22px] leading-6 text-[#18181b] 2xl:block">
            {PROFILE.name}
          </span>
        </Link>

        <nav aria-label="Pages" className="no-scrollbar -my-1 flex min-w-0 flex-1 items-center justify-start gap-3.5 overflow-x-auto px-4 py-4 xl:justify-center-safe">
          {NAV.map((n) => (
            <NavNote key={n.label} item={n} active={isActive(n)} />
          ))}
        </nav>

        <div className="flex shrink-0 items-center py-3">
          <ControlCard theme={theme} onSetTheme={onSetTheme} />
        </div>
      </div>
    </header>
  )
}

/**
 * Digital mode: the cork board becomes an engineering tab bar.
 * Hybrid mode reuses it on a paper strip, with a pinned photo and highlighter tabs.
 */
function DigitalHeader({ theme, onSetTheme, path }: { theme: Theme; onSetTheme: (t: Theme) => void; path: Path }) {
  const soundOn = useSoundEnabled()
  const hybrid = theme === 'hybrid'
  return (
    <header
      className={`sticky top-0 z-20 ${hybrid ? 'border-b-2 border-ink bg-surface/95 shadow-[0_3px_0_var(--ink-primary)]' : 'border-b border-ink-2/40 bg-canvas/90 backdrop-blur-md'}`}
    >
      <div className="mx-auto flex max-w-6xl items-stretch gap-4 px-4">
        <Link to="/" className="flex shrink-0 items-center gap-3 py-3" aria-label={`${PROFILE.name}, back to overview`}>
          <span className={`relative block size-9 overflow-hidden ${hybrid ? '-rotate-3 border-2 border-ink' : 'border border-ink-2/70'}`}>
            <Photo compact />
          </span>
          <span className="hidden leading-tight sm:block">
            <span className="block font-mono text-[13px] font-bold tracking-wider text-ink">{PROFILE.name.toUpperCase().replace(/ /g, '_')}</span>
            <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-ink-2">
              <span className="size-1.5 rounded-full bg-m-green" /> {hybrid ? 'DESK + WORKSPACE' : 'WORKSPACE ONLINE'}
            </span>
          </span>
        </Link>

        <nav aria-label="Pages" className="no-scrollbar flex min-w-0 flex-1 items-stretch overflow-x-auto xl:justify-center-safe">
          {NAV.map((n, i) => {
            const active = !n.section && n.to === path
            return (
              <Link
                key={n.label}
                to={n.to}
                section={n.section}
                onClick={() => sound.tick()}
                aria-current={active ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 font-mono text-[11px] tracking-widest uppercase ${
                  active
                    ? hybrid
                      ? 'border-m-blue bg-s-yellow text-paper-ink'
                      : 'border-ink-2 bg-ink-2/10 text-ink'
                    : 'border-transparent text-ink-2 hover:bg-ink-2/5 hover:text-ink'
                }`}
              >
                <span className="opacity-50">{String(i + 1).padStart(2, '0')}</span>
                {active ? `[${n.label}]` : n.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2 py-3 font-mono text-[10px] tracking-widest">
          <button
            onClick={toggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'Mute sound effects' : 'Turn on sound effects'}
            className="flex h-8 items-center gap-1.5 border border-ink-2/60 px-2.5 text-ink-2 hover:bg-ink-2/10"
          >
            {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span className="hidden md:inline">SND:{soundOn ? 'ON' : 'OFF'}</span>
          </button>
          <ModePicker theme={theme} onPick={onSetTheme} look="mono" />
        </div>
      </div>
    </header>
  )
}

/** Shown at the top of every full page. */
export function PageBack({ label }: { label: string }) {
  return (
    <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5 pt-12 font-mono text-xs tracking-widest">
      <Link to="/" className="btn-ink inline-flex items-center gap-2 bg-surface px-3 py-2 font-bold">
        <ArrowLeft size={14} /> OVERVIEW
      </Link>
      <span className="text-ink-2">/ {label.toUpperCase()}</span>
    </div>
  )
}

/** Small call-to-action at the bottom of each full page. */
export function PageOutro() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-32">
      <div className="paper flex flex-wrap items-center justify-between gap-4 p-6">
        <p className="text-xl font-bold tracking-[-0.02em]">Like what you see? Let's build something together.</p>
        <Link to="/" section="contact" className="btn-ink inline-flex items-center gap-2 bg-m-blue px-5 py-3 font-bold text-white">
          Get in touch <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  )
}

export function Footer() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-28">
      <Ruler className="overflow-hidden" />
      <footer className="mt-6 flex flex-wrap justify-between gap-3 font-mono text-[11px] tracking-widest text-ink-2">
        <span>© 2025 {PROFILE.name.toUpperCase()} · DRAFTED BY HAND, SPED UP BY AI</span>
        <span>SHEET 01 OF 01 · SCALE 1:1</span>
      </footer>
    </div>
  )
}

/* ---------- Process: drawn inside a spiral sketchbook ---------- */

const STEPS = [
  { n: '01', title: 'Vision', who: 'HUMAN', body: 'Talk to the people involved, sketch the problem on paper, decide what not to build.' },
  { n: '02', title: 'Blocks', who: 'HUMAN', body: 'Split the system into small, testable blocks with clear inputs and outputs.' },
  { n: '03', title: 'Hyperboost', who: 'AI + HUMAN', body: 'AI drafts code, tests and refactors at speed. I review every line it writes.', ai: true },
  { n: '04', title: 'Ship', who: 'HUMAN SIGN-OFF', body: 'Measure, document and deploy. Nothing goes live without my sign-off.', done: true },
]
const SKETCH_RADII = [
  '14px 6px 12px 8px / 8px 12px 6px 14px',
  '6px 14px 8px 12px / 12px 6px 14px 8px',
  '12px 8px 14px 6px / 6px 14px 8px 12px',
  '8px 12px 6px 14px / 14px 8px 12px 6px',
]

function StepBox({ s, i }: { s: (typeof STEPS)[number]; i: number }) {
  return (
    <div
      className={`sketch-box relative border-[2.5px] border-[#27272a] p-4 ${s.ai ? 'bg-[#2563eb] text-white' : 'text-[#27272a]'}`}
      style={{ borderRadius: SKETCH_RADII[i], rotate: `${[-1.2, 0.8, -0.6, 1][i]}deg` }}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] tracking-widest opacity-70">STEP_{s.n}</span>
        {s.ai ? <Sparkles size={16} /> : null}
        {s.done ? <span className="block rotate-[-8deg] border-2 border-[#16a34a] px-1.5 font-mono text-[10px] font-bold text-[#16a34a]">VERIFIED</span> : null}
      </div>
      <h3 className="mt-2 text-2xl font-bold tracking-[-0.03em]">{s.title}</h3>
      <p className={`font-mono text-[10px] tracking-wider ${s.ai ? 'text-white/80' : 'text-[#52525b]'}`}>{s.who}</p>
      <p className={`mt-2 font-hand text-[21px] leading-6 ${s.ai ? 'text-white/90' : 'text-[#3f3f46]'}`}>{s.body}</p>
    </div>
  )
}

const DownArrow = () => <p className="py-1 text-center font-hand text-3xl leading-none text-[#e11d48]">↓</p>

export function Process() {
  return (
    <section id="process" className="relative mx-auto max-w-6xl scroll-mt-28 px-5 py-24">
      <SectionLabel id="BLK_02" title="The workbench" note="a spread from my sketchbook" />
      {/* Open hardcover sketchbook: two cream pages, wire binding in the gutter, elastic band and ribbon. */}
      <div className="sketchbook relative mx-auto max-w-5xl">
        <div className="sb-pages relative grid md:grid-cols-2">
          {/* left page */}
          <div className="sb-page sb-left relative px-6 pt-8 pb-12 md:px-10">
            <p className="font-hand text-3xl text-[#27272a]">How I work</p>
            <p className="font-mono text-[10px] tracking-widest text-[#71717a]">BLOCK BY BLOCK · HUMAN FIRST</p>
            <div className="mt-6 space-y-1">
              <StepBox s={STEPS[0]} i={0} />
              <DownArrow />
              <StepBox s={STEPS[1]} i={1} />
            </div>
            <Doodle kind="bulb" className="absolute top-6 right-8 size-14 text-[#a1a1aa]" />
            <span className="sb-num absolute bottom-4 left-6 font-mono text-[11px] text-[#a1a1aa]">12</span>
          </div>
          {/* right page */}
          <div className="sb-page sb-right relative px-6 pt-8 pb-12 md:px-10">
            <p className="hidden text-right font-hand text-2xl text-[#e11d48] md:block">→ continued</p>
            <div className="mt-2 space-y-1 md:mt-9">
              <StepBox s={STEPS[2]} i={2} />
              <DownArrow />
              <StepBox s={STEPS[3]} i={3} />
            </div>
            <div className="mt-6 flex items-center justify-end gap-2 text-[#e11d48]">
              <HandArrow className="h-8 w-14 -rotate-12" flip />
              <p className="rotate-2 font-hand text-2xl">AI speeds it up. It doesn't decide.</p>
            </div>
            <span className="sb-num absolute right-6 bottom-4 font-mono text-[11px] text-[#a1a1aa]">13</span>
          </div>
          {/* wire binding down the gutter */}
          <div aria-hidden className="craft pointer-events-none absolute inset-y-6 left-1/2 hidden -translate-x-1/2 flex-col justify-between md:flex">
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i} className="block h-[7px] w-9 rounded-full border-2 border-[#3f3f46] bg-[linear-gradient(#f4f4f5,#9ca3af)]" />
            ))}
          </div>
        </div>
        {/* elastic band + ribbon bookmark */}
        <span aria-hidden className="craft pointer-events-none absolute -inset-y-3 right-10 w-3 rounded-sm bg-[#18181b] shadow-[1px_0_0_rgba(255,255,255,0.15)_inset]" />
        <span aria-hidden className="craft pointer-events-none absolute -bottom-12 left-[38%] h-14 w-4 bg-[#e11d48] [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]" />
        <Pencil className="absolute -right-10 -bottom-8 hidden h-6 w-56 rotate-[-6deg] lg:block" />
      </div>
      <Oscilloscope className="absolute top-24 right-5 hidden w-56 lg:block" />
    </section>
  )
}

/* ---------- Projects: manila folders ---------- */

export function Schematics() {
  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-28 px-5 py-16">
      <SectionLabel id="BLK_03" title="Projects" note="pulled from the filing cabinet" />
      <div className="space-y-16">
        {PROJECTS.map((p, i) => (
          <SchematicCard key={p.id} p={p} index={i} />
        ))}
      </div>
      <SideProjects />
    </section>
  )
}

/** Overview: three compact folders, then a link to the full filing cabinet. */
export function ProjectsPreview() {
  const list = PROJECTS.slice(0, 3)
  return (
    <section id="projects" className="relative mx-auto max-w-6xl scroll-mt-28 px-5 py-24">
      <SectionLabel id="BLK_03" title="Projects" note="a peek inside the filing cabinet" />
      <Doodle kind="bolt" className="absolute top-20 right-14 hidden size-14 rotate-12 text-m-orange/60 md:block" />
      <CoffeeRing className="absolute top-8 right-36 hidden size-28 md:block" />
      <CircuitTrace className="absolute top-10 -left-36 hidden h-80 w-52 xl:block" />
      <Chip className="absolute top-20 right-12 hidden md:block" label="PRJ-03" />
      <div className="grid gap-x-8 gap-y-12 md:grid-cols-3">
        {list.map((p) => (
          <article key={p.id} className="relative flex flex-col pt-8">
            <div className="folder-tab absolute top-0 left-5 z-10 flex h-[34px] items-center px-4 font-mono text-[11px] font-bold tracking-widest">{p.id}</div>
            <div className="folder relative flex flex-1 flex-col p-3">
              <div className="paper flex flex-1 flex-col p-5 shadow-none!">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-2xl font-bold tracking-[-0.03em]">{p.name}</h3>
                  <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${p.status === 'DEPLOYED' ? 'bg-m-green' : 'bg-m-blue'}`} title={p.status} />
                </div>
                <p className="mt-1 font-mono text-[11px] tracking-widest text-ink-2">
                  {p.year} · {p.role.toUpperCase()}
                </p>
                <p className="mt-3 line-clamp-3 flex-1 text-[15px] leading-relaxed text-ink-2">{p.summary}</p>
                <p className="mt-4 border-l-4 border-m-orange pl-3 text-sm font-semibold">{p.outcome}</p>
                <Link
                  to="/projects"
                  section={p.id}
                  className="mt-5 inline-flex items-center gap-1 self-start font-mono text-xs font-medium underline decoration-2 underline-offset-4 hover:text-m-blue"
                >
                  OPEN SCHEMATIC <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
      <Explore to="/projects" shown={list.length} total={PROJECTS.length + SIDE_COUNT} label="projects" />
    </section>
  )
}

/* ---------- Experience: a torn notebook page ---------- */

export function Experience({ preview = false }: { preview?: boolean }) {
  const list = preview ? LOG.slice(0, 2) : LOG
  return (
    <section id="experience" className={`mx-auto max-w-6xl scroll-mt-28 px-5 ${preview ? 'py-24' : 'py-16'}`}>
      <div className="grid items-start gap-12 lg:grid-cols-[1fr_2fr]">
        <div className="relative">
          <SectionLabel id="BLK_07" title="Experience" />
          <Doodle kind="spiral" className="mt-6 hidden size-20 lg:block" />
          <CircuitTrace className="mt-6 hidden h-56 w-40 lg:block" />
          <p className="-mt-8 max-w-xs text-ink-2">Where I've worked, newest entry first. Full CV on request.</p>
        </div>
        <div className="notebook-wrap relative drop-shadow-[4px_4px_0_var(--ink-primary)]">
          <PaperClip className="-top-5 right-10 -rotate-6" />
          <div className="notebook relative pt-8 pr-6 pb-16 pl-20">
            <PunchHoles />
            <ol>
              {list.map((l) => (
                <li key={l.when} className="relative mb-8 last:mb-0">
                  <Check size={18} strokeWidth={3} className="absolute top-[7px] -left-[26px] text-m-red" />
                  <p className="font-mono text-xs leading-8 tracking-widest text-ink-2">{l.when}</p>
                  <p className="text-xl leading-8 font-bold tracking-[-0.02em]">
                    {l.what} <span className="text-[15px] font-medium text-m-blue">@ {l.where}</span>
                  </p>
                  <p className="font-hand text-2xl leading-8 text-ink-2">{l.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      {preview && <Explore to="/experience" shown={list.length} total={LOG.length} label="experience" />}
    </section>
  )
}

/* ---------- Contact: an airmail envelope ---------- */

export function Contact() {
  const { addNote } = useTool()
  return (
    <section id="contact" className="mx-auto max-w-6xl scroll-mt-28 px-5 pt-24 pb-24">
      <div className="digital-only relative mb-14 hidden justify-end sm:flex">
        <NeonSign text="let's build" color="#22d3ee" className="mr-6" />
      </div>
      <div className="airmail relative">
        <CoffeeRing className="absolute -top-14 -left-12 z-10 hidden size-32 md:block" />
        <div className="relative overflow-hidden border-2 border-ink bg-surface px-7 pt-28 pb-10 md:px-14 md:pt-32 md:pb-14">
          {/* envelope flap */}
          <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="craft pointer-events-none absolute inset-x-0 top-0 h-24 w-full md:h-28" aria-hidden>
            <path d="M0 0 L50 30 L100 0" fill="none" stroke="var(--ink-secondary)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <p className="absolute top-6 left-7 font-mono text-xs tracking-widest text-ink-2 md:left-14">[BLK_08] · PAR AVION · AIRMAIL</p>

          <div className="absolute top-5 right-5 md:top-7 md:right-10">
            <PostageStamp className="h-32 w-[104px] rotate-3">
              <div className="flex h-full flex-col">
                <div className="min-h-0 flex-1 overflow-hidden">
                  <Photo compact />
                </div>
                <p className="mt-1 text-center font-mono text-[8px] font-bold tracking-widest text-[#18181b]">WORKSHOP POST · 25¢</p>
              </div>
            </PostageStamp>
            {/* postmark */}
            <div className="craft pointer-events-none absolute top-12 -left-14 grid size-[88px] -rotate-12 place-items-center rounded-full border-2 border-m-red/70 text-center font-mono text-[9px] leading-tight font-bold text-m-red/80">
              <div className="grid size-[72px] place-items-center rounded-full border border-m-red/60">
                {PROFILE.location.split(',')[0].toUpperCase()}
                <br />
                2025
              </div>
            </div>
          </div>

          <p className="font-mono text-xs leading-7 tracking-wider text-ink-2">
            TO: <span className="font-hand text-2xl tracking-normal text-ink">you, with a project in mind</span>
            <br />
            FROM: <span className="font-hand text-2xl tracking-normal text-ink">{PROFILE.name}</span>
          </p>
          <h2 className="mt-6 max-w-3xl text-4xl leading-[1.02] font-bold tracking-[-0.03em] md:text-6xl">
            Got a messy whiteboard? Let's turn it into a <span className="text-m-blue">blueprint.</span>
          </h2>
          <p className="mt-5 max-w-xl text-[17px] text-ink-2">Tell me what you're building. I reply within two working days, with honest questions before any quote.</p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a href={`mailto:${PROFILE.email}`} className="btn-ink inline-flex items-center gap-2 bg-m-blue px-5 py-3 font-bold text-white">
              <Mail size={16} /> {PROFILE.email}
            </a>
            <button onClick={addNote} className="btn-ink inline-flex items-center gap-2 bg-s-yellow px-5 py-3 font-bold text-paper-ink">
              Leave a sticky note <span className="font-mono text-xs opacity-60">(N)</span>
            </button>
          </div>
          <div className="mt-10 flex flex-wrap gap-6 font-mono text-xs tracking-wider">
            {PROFILE.socials.map((s) => (
              <a key={s.label} href={s.href} className="inline-flex items-center gap-1 underline decoration-2 underline-offset-4 hover:text-m-blue">
                {s.label.toUpperCase()} <ArrowUpRight size={13} />
              </a>
            ))}
          </div>
          <p className="absolute right-10 bottom-8 hidden rotate-[-4deg] font-hand text-3xl text-m-red md:block">coffee's on me</p>
        </div>
        <Tape variant="masking" className="-bottom-3 left-1/2 -translate-x-1/2 rotate-2" />
      </div>
    </section>
  )
}
