import { Link } from '../router'
import { LOG, PROFILE, PROJECTS, STEPS, TECH, type Project } from '../data'
import { Architecture, Headline, Screen, SectionHead, Stamp } from '../components/ui'
import { AiConsole, FloppyDisk, OpenToWork, ShortcutChord, StickerLid } from '../components/Studio'
import { useSiteStyle } from '../style'

const featured = PROJECTS.find((p) => p.featured) ?? PROJECTS[0]
const others = PROJECTS.filter((p) => p !== featured).slice(0, 2)
const city = PROFILE.location.split(',')[0].toUpperCase()

/* ---------- Hero (§8.7) ---------- */

function Hero() {
  const studio = useSiteStyle() === 'studio'
  return (
    <section className="container-x mt-[30px] grid items-end gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
      <div>
        {studio ? (
          <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Stamp>
              {PROFILE.role} · {city}
            </Stamp>
            <OpenToWork />
          </div>
        ) : (
          <Stamp className="mb-6">
            {PROFILE.role} · {city} · {PROFILE.available}
          </Stamp>
        )}
        <Headline as="h1" className="display" text={'I build systems\nthat'} serif="think." reveal />
        <p className="body-lg mt-7 max-w-[500px] text-ink-2">
          I'm {PROFILE.name}. I sketch the problem by hand, split it into honest blocks, and use AI as a power tool to build them. Every line
          still gets my review.
        </p>
        <div className="mt-8 flex flex-wrap gap-2.5">
          <Link to="/work" className="pill pill-primary">
            See my work
          </Link>
          <a href={PROFILE.cv} className="pill pill-secondary">
            Download CV
          </a>
        </div>
      </div>

      {/* Studio: the AI console is the one hero device (§18.6). Flat: hero frame (§8.8). */}
      {studio ? (
        <AiConsole p={featured} />
      ) : (
      <Link to="/work" section={featured.id} className="hero-frame block" aria-label={`${featured.name} — ${featured.tagline}`}>
        <Screen
          className="h-[240px] md:h-[380px]"
          stamp={`${featured.id.replace('SCH_', 'PRJ-')} · ${featured.status} · ${featured.year}`}
          title={`${featured.name} — ${featured.tagline}`}
        >
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
            <Architecture blocks={featured.blocks} compact label={featured.name} />
          </div>
        </Screen>
      </Link>
      )}
    </section>
  )
}

/* ---------- Tech strip (§8.9) ---------- */

function TechStrip() {
  if (useSiteStyle() === 'studio')
    return (
      <div className="container-x section">
        <StickerLid />
      </div>
    )
  return (
    <div className="container-x section">
      <ul aria-label="Tools I use" className="tech-strip">
        {TECH.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  )
}

/* ---------- Selected work (§8.11, §8.12) ---------- */

function FeatureCard({ p }: { p: Project }) {
  return (
    <Link
      to="/work"
      section={p.id}
      aria-label={p.name}
      className="feature-card flex min-h-[380px] flex-col rounded-tile bg-feature p-6 text-on-feature md:col-span-2 lg:col-span-1"
    >
      <p className="stamp opacity-80">FEATURED · {p.year}</p>
      <h3 className="card-title mt-5">{p.name}</h3>
      <p className="mt-3 max-w-[40ch]">{p.summary}</p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-8">
        <span className="tag">{p.stack.slice(0, 3).join(' · ')}</span>
      </div>
    </Link>
  )
}

function ProjectTile({ p }: { p: Project }) {
  return (
    <Link to="/work" section={p.id} className="project-tile tile flex flex-col gap-3 p-4">
      <div className="well zoom-img h-[220px]">
        <div className="flex h-full flex-col justify-between">
          <p className="stamp p-4 text-well-muted">
            {p.id.replace('SCH_', 'PRJ-')} · {p.status}
          </p>
          <Architecture blocks={p.blocks} compact label={p.name} />
        </div>
      </div>
      <h3 className="font-medium">
        {p.name} — {p.tagline}
      </h3>
      <Stamp>
        {p.stack.slice(0, 2).join(' · ')} · {p.year}
      </Stamp>
    </Link>
  )
}

function SelectedWork() {
  const studio = useSiteStyle() === 'studio'
  return (
    <section id="work" className="container-x section">
      <SectionHead
        stamp={`INDEX · ${PROJECTS.length} CASE STUDIES`}
        text="Selected"
        serif="work"
        aside={
          <Link to="/work" className="ghost-link">
            All projects →
          </Link>
        }
      />
      {studio ? (
        <div className="sk-disks">
          {[featured, ...others].map((p, i) => (
            <FloppyDisk key={p.id} p={p} i={i} featured={p === featured} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <FeatureCard p={featured} />
          {others.map((p) => (
            <ProjectTile key={p.id} p={p} />
          ))}
        </div>
      )}
    </section>
  )
}

/* ---------- How I work (§8.13) ---------- */

function Process() {
  const studio = useSiteStyle() === 'studio'
  return (
    <section id="process" className="container-x section grid gap-7 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
      <div>
        <Stamp className="mb-4">PROCESS · HUMAN FIRST</Stamp>
        <Headline text={'Drafted by hand,\nsped up by'} serif="AI." />
        <p className="mt-6 max-w-[36ch] text-ink-2">AI speeds the work up. It doesn't decide what gets built, and it never ships without me.</p>
      </div>
      <div>
      {studio && <ShortcutChord />}
      <ol className="ruled">
        {STEPS.map((s) => (
          <li key={s.n}>
            <span className="stamp text-stamp">{s.n}</span>
            <p className="step">
              {s.ai ? <span className="ai-highlight">{s.title}</span> : s.title}
              <span className="stamp mt-2 block font-normal text-stamp">{s.who}</span>
            </p>
            <p className="text-ink-2">{s.body}</p>
          </li>
        ))}
      </ol>
      </div>
    </section>
  )
}

/* ---------- Experience (ruled list reused) ---------- */

function Experience() {
  return (
    <section id="experience" className="container-x section grid gap-7 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
      <div>
        <Stamp className="mb-4">EXPERIENCE · {PROFILE.years} YEARS</Stamp>
        <Headline text="Where I've" serif="worked" />
        <Link to="/about" className="ghost-link mt-6">
          More about me →
        </Link>
      </div>
      <ol className="ruled">
        {LOG.map((l) => (
          <li key={l.when}>
            <span className="stamp tabular text-stamp">{l.when.split(' ')[0]}</span>
            <p className="step">
              {l.what}
              <span className="mt-1 block text-[15px] font-medium text-ink-2">@ {l.where}</span>
            </p>
            <p className="text-ink-2">{l.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Home() {
  return (
    <>
      <Hero />
      <TechStrip />
      <SelectedWork />
      <Process />
      <Experience />
    </>
  )
}
