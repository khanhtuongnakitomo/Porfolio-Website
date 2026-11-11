import type { CSSProperties } from 'react'
import { ImagePlus } from 'lucide-react'
import { JOURNEY, type JourneyItem } from '../data'
import { SectionLabel } from './Bits'
import { PushPin, Tape, type PinColor } from './Craft'
import { Doodle } from './Decor'

const PINS: PinColor[] = ['red', 'blue', 'green', 'yellow', 'orange', 'black', 'red', 'blue']
const STICKY_BG = { yellow: 'bg-s-yellow', orange: 'bg-s-orange', blue: 'bg-s-blue' }

/** Red yarn between pins, drawn with a little sag on each span. */
function yarnPath(items: JourneyItem[]) {
  const pts = items.map((it) => [it.x + it.w / 2, it.y + 0.6])
  return pts
    .map(([x, y], i) => {
      if (i === 0) return `M${x} ${y}`
      const [px, py] = pts[i - 1]
      return `Q${(px + x) / 2} ${Math.max(py, y) + 6} ${x} ${y}`
    })
    .join(' ')
}

function ProjectPhoto({ item }: { item: JourneyItem }) {
  return (
    <figure className="polaroid relative border-2 border-[#18181b] bg-white p-2 pb-3 shadow-[3px_4px_0_rgba(24,24,27,0.5)]">
      <div className="aspect-[4/3] overflow-hidden border border-[#18181b]">
        {item.photo ? (
          <img src={item.photo} alt={item.title} className="h-full w-full object-cover" draggable={false} />
        ) : (
          <div className="photo-ph flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#ece7de] text-[#71717a]">
            <ImagePlus size={22} strokeWidth={1.75} />
            <span className="font-mono text-[9px] tracking-widest">PROJECT PHOTO</span>
          </div>
        )}
      </div>
      <figcaption className="mt-2 px-1 text-[#18181b]">
        <span className="font-mono text-[10px] font-bold tracking-widest text-[#e11d48]">{item.year}</span>
        <span className="block text-[15px] leading-tight font-bold">{item.title}</span>
        <span className="mt-0.5 block font-hand text-lg leading-5 text-[#52525b]">{item.text}</span>
      </figcaption>
    </figure>
  )
}

function Note({ item }: { item: JourneyItem }) {
  return (
    <div className={`sticky-note p-4 ${STICKY_BG[item.color ?? 'yellow']}`}>
      <span className="font-mono text-[10px] font-bold tracking-widest text-[#e11d48]">{item.year}</span>
      <p className="mt-1 text-[16px] leading-tight font-bold text-[#18181b]">{item.title}</p>
      <p className="mt-1.5 font-hand text-xl leading-6 text-[#27272a]">{item.text}</p>
    </div>
  )
}

function Card({ item }: { item: JourneyItem }) {
  return (
    <div className="index-card relative px-4 pt-2.5 pb-4">
      <div className="flex h-[28px] items-center justify-between">
        <span className="font-mono text-[10px] font-bold tracking-widest text-m-red">{item.year}</span>
        <span className="font-mono text-[10px] tracking-widest text-ink-2">MILESTONE</span>
      </div>
      <p className="mt-2 text-[17px] leading-6 font-bold">{item.title}</p>
      <p className="font-hand text-xl leading-6 text-ink-2">{item.text}</p>
    </div>
  )
}

export function JourneyBoard() {
  return (
    <section id="journey" className="relative mx-auto max-w-6xl scroll-mt-28 px-5 py-24">
      <SectionLabel id="BOARD_01" title="My journey so far" note="pinned up as I go" />
      <div className="journey-board cork relative rounded-md border-[14px] border-[var(--frame)] p-6 shadow-[inset_0_3px_10px_rgba(0,0,0,0.35),6px_7px_0_var(--ink-primary)] lg:h-[780px] lg:p-0">
        {/* red string (desktop layout only) */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="journey-string pointer-events-none absolute inset-0 z-[1] hidden h-full w-full lg:block">
          <path d={yarnPath(JOURNEY)} fill="none" stroke="#dc2626" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>

        <ol className="grid gap-10 sm:grid-cols-2 lg:block">
          {JOURNEY.map((item, i) => (
            <li
              key={item.year + item.title}
              className="relative z-[2] lg:absolute lg:top-[var(--y)] lg:left-[var(--x)] lg:w-[var(--w)]"
              style={{ '--x': `${item.x}%`, '--y': `${item.y}%`, '--w': `${item.w}%`, rotate: item.kind === 'card' ? '0deg' : `${item.rot}deg` } as CSSProperties}
            >
              <PushPin color={PINS[i % PINS.length]} size={18} className="-top-2.5 left-1/2 z-20 -translate-x-1/2" />
              {item.kind === 'photo' ? <ProjectPhoto item={item} /> : item.kind === 'sticky' ? <Note item={item} /> : <Card item={item} />}
            </li>
          ))}
        </ol>

        {/* board extras */}
        <div className="craft pointer-events-none absolute bottom-6 left-[46%] z-[2] hidden rotate-[-3deg] lg:block">
          <Tape variant="masking" className="-top-3 left-1/2 w-16 -translate-x-1/2" />
          <p className="border-2 border-[#18181b] bg-white px-3 py-1.5 font-hand text-xl text-[#18181b]">to be continued...</p>
        </div>
        <span className="hidden lg:block">
          <PushPin color="yellow" size={14} className="top-[46%] left-[90%]" />
          <PushPin color="blue" size={14} className="top-[93%] left-[8%]" />
        </span>
        <Doodle kind="star" className="absolute top-[45%] left-[44%] z-[1] hidden size-10 text-[#18181b]/40 lg:block" />
      </div>
    </section>
  )
}
