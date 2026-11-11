import { useState } from 'react'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import { Pins, Tag } from './Bits'
import { sound } from '../sound'
import { Link } from '../router'
import { BinderClip, PaperClip, Tape } from './Craft'

export type Block = { label: string; sub: string; kind: 'io' | 'human' | 'ai' | 'store' }
export type Project = {
  id: string
  name: string
  year: string
  role: string
  summary: string
  outcome: string
  status: 'DEPLOYED' | 'IN BETA'
  blocks: Block[]
  spec: [string, string][]
  ports: string[]
  stack: string[]
  note: string
}

const KIND_STYLE: Record<Block['kind'], string> = {
  io: 'bg-canvas',
  human: 'bg-surface',
  ai: 'bg-m-blue text-white',
  store: 'bg-s-yellow text-paper-ink',
}

function Connector() {
  return (
    <div className="flex shrink-0 items-center justify-center font-mono text-xs text-ink-2 md:px-1">
      <span className="hidden md:inline">O──▶</span>
      <span className="py-1 md:hidden">O<br />│<br />▼</span>
    </div>
  )
}

function BlockDiagram({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col items-stretch md:flex-row md:items-center">
      {blocks.map((b, i) => (
        <div key={b.label} className="contents">
          {i > 0 && <Connector />}
          <div
            className={`relative min-w-0 flex-1 border-2 border-ink px-3 py-3 shadow-[3px_3px_0_var(--ink-primary)] ${KIND_STYLE[b.kind]}`}
          >
            <p className="font-mono text-[10px] tracking-wider opacity-70">
              BLK_{String(i + 1).padStart(2, '0')}
              {b.kind === 'ai' && ' · AI'}
            </p>
            <p className="mt-1 flex items-center gap-1 text-sm leading-tight font-bold">
              {b.kind === 'ai' && <Sparkles size={13} />}
              {b.label}
            </p>
            <p className="mt-0.5 text-xs leading-snug opacity-75">{b.sub}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

function SpecSheet({ p }: { p: Project }) {
  return (
    <div className="grid gap-6 font-mono text-[13px] md:grid-cols-[1.4fr_1fr]">
      <dl className="divide-y-2 divide-dashed divide-ink/20 border-2 border-ink">
        {p.spec.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[120px_1fr] gap-3 px-3 py-2">
            <dt className="text-ink-2 uppercase">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div>
        <p className="mb-2 text-[11px] tracking-widest text-ink-2">PORTS</p>
        <ul className="space-y-1.5">
          {p.ports.map((port) => (
            <li key={port} className="flex gap-2">
              <span className="text-m-blue">O──▶</span>
              {port}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function SchematicCard({ p, index }: { p: Project; index: number }) {
  const [view, setView] = useState<'diagram' | 'spec'>('diagram')
  const tilt = index % 2 === 0 ? '-rotate-1' : 'rotate-1'
  const fastener = index % 3
  return (
    // Manila folder with a labelled tab; the schematic is a sheet clipped inside it.
    <article id={p.id} className="relative scroll-mt-32 pt-9">
      <div className="folder-tab absolute top-0 left-6 z-10 flex h-[38px] items-center gap-2 px-5 font-mono text-xs font-bold tracking-widest">
        {p.id} <span className="font-hand text-lg font-normal tracking-normal">{p.name.toLowerCase()}</span>
      </div>
      <div className="folder-tab absolute top-3 right-10 hidden h-7 w-28 opacity-70 md:block" />
      <div className="folder relative p-3 md:p-4">
        <div className="paper relative p-6 shadow-none! md:p-8">
          <Pins />
          {fastener === 0 && <PaperClip className="-top-6 right-16 rotate-[8deg]" />}
          {fastener === 1 && <BinderClip className="-top-8 left-1/2 -translate-x-1/2" />}
          {fastener === 2 && (
            <>
              <Tape variant="duct" className="-top-3 left-12 -rotate-3" />
              <Tape variant="duct" className="-top-3 right-12 rotate-3" />
            </>
          )}

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-widest text-ink-2">
            [{p.id}] · {p.year} · {p.role}
          </p>
          <h3 className="mt-1 text-3xl font-bold tracking-[-0.03em]">{p.name}</h3>
        </div>
        <div className="flex items-center gap-3">
          <Tag tone={p.status === 'DEPLOYED' ? 'green' : 'blue'}>● {p.status}</Tag>
          <div role="tablist" className="flex border-2 border-ink font-mono text-[11px]">
            {(['diagram', 'spec'] as const).map((v) => (
              <button
                key={v}
                role="tab"
                aria-selected={view === v}
                onClick={() => {
                  if (v === view) return
                  sound.flip()
                  setView(v)
                }}
                className={`px-3 py-1.5 tracking-wide transition-colors ${
                  view === v ? 'bg-ink text-canvas' : 'hover:bg-ink/10'
                }`}
              >
                {v === 'diagram' ? 'VISUAL BLOCK DIAGRAM' : 'ARCHITECTURE SPEC'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_2.2fr]">
        <div>
          <p className="text-[15px] leading-relaxed text-ink-2">{p.summary}</p>
          <p className="mt-4 border-l-4 border-m-orange pl-3 text-[15px] font-semibold">{p.outcome}</p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {p.stack.map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="min-h-[150px]">
            {view === 'diagram' ? <BlockDiagram blocks={p.blocks} /> : <SpecSheet p={p} />}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className={`${tilt} font-hand text-2xl text-m-red`}>{p.note}</p>
            <Link to="/" section="contact" className="inline-flex items-center gap-1 font-mono text-xs font-medium underline decoration-2 underline-offset-4 hover:text-m-blue">
              REQUEST CASE STUDY <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </div>
        </div>
      </div>
    </article>
  )
}
