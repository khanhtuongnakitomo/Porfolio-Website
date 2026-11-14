import { Link } from '../router'
import { PROJECTS, SIDE_PROJECTS, type Project } from '../data'
import { Architecture, Headline, SectionHead, Stamp } from '../components/ui'

function CaseStudy({ p, n }: { p: Project; n: number }) {
  return (
    <article id={p.id} aria-labelledby={`${p.id}-t`} className="border-t border-ink pt-10">
      <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <Stamp>
            {String(n).padStart(2, '0')} · {p.year} · {p.role} · {p.status}
          </Stamp>
          <h2 id={`${p.id}-t`} className="card-title mt-5">
            {p.name}
          </h2>
          <p className="mt-2 text-[19px] font-medium text-ink-2">{p.tagline}</p>
        </div>
        <div>
          <p className="body-lg">{p.summary}</p>
          <p className="mt-5 border-t border-line pt-5">
            <span className="stamp mb-2 block text-stamp">OUTCOME</span>
            <span className="font-medium">{p.outcome}</span>
          </p>
          <div className="mt-6 flex flex-wrap gap-1.5">
            {p.stack.map((s) => (
              <span key={s} className="tag-outline">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Figure: architecture on a well, inside a hero frame (§8.17). */}
      <figure className="mt-10">
        <div className="hero-frame">
          <div className="well">
            <p className="stamp p-5 pb-0 text-well-muted md:p-6 md:pb-0">ARCHITECTURE · HUMAN-BUILT OUTLINED · MODEL FILLED</p>
            <Architecture blocks={p.blocks} label={p.name} />
          </div>
        </div>
        <figcaption className="stamp mt-3 text-stamp">
          FIG. {String(n).padStart(2, '0')} · {p.name} · {p.note}
        </figcaption>
      </figure>

      <div className="mt-10 grid gap-x-16 gap-y-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h3 className="stamp mb-4 text-stamp">SPEC</h3>
          <dl className="ruled">
            {p.spec.map(([k, v]) => (
              <div key={k} className="grid-cols-[120px_1fr]! max-md:grid-cols-1!">
                <dt className="stamp text-stamp">{k}</dt>
                <dd className="max-md:col-start-1!">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h3 className="stamp mb-4 text-stamp">INTERFACES</h3>
          <ul className="space-y-2 font-mono text-[13px]">
            {p.ports.map((port) => (
              <li key={port}>→ {port}</li>
            ))}
          </ul>
          <Link to="/" section="contact" className="ghost-link mt-8">
            Ask for the full case study ↗
          </Link>
        </div>
      </div>
    </article>
  )
}

export function Work() {
  return (
    <>
      <section className="container-x mt-[30px]">
        <Stamp className="mb-6">
          INDEX · {PROJECTS.length} CASE STUDIES · {SIDE_PROJECTS.length} EXPERIMENTS
        </Stamp>
        <Headline as="h1" className="display" text="Selected" serif="work." reveal />
        <p className="body-lg mt-7 max-w-[560px] text-ink-2">
          Each project shows which parts I built by hand and which part is a model. Outlined boxes are mine; filled boxes are AI.
        </p>
      </section>

      <div className="container-x section space-y-20">
        {PROJECTS.map((p, i) => (
          <CaseStudy key={p.id} p={p} n={i + 1} />
        ))}
      </div>

      <section id="experiments" className="container-x section">
        <SectionHead stamp="SIDE PROJECTS · OPEN SOURCE" text="Smaller" serif="builds" />
        <ul className="ruled">
          {SIDE_PROJECTS.map((p) => (
            <li key={p.id}>
              <span className="stamp tabular text-stamp">{p.year}</span>
              <p className="step">
                {p.name}
                <span className="stamp mt-2 block font-normal text-stamp">{p.tags.join(' · ')}</span>
              </p>
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                <p className="text-ink-2">{p.desc}</p>
                <span className="flex gap-5 text-[15px]">
                  {p.code && (
                    <a href={p.code} className="ghost-link" aria-label={`${p.name} source code`}>
                      Code ↗
                    </a>
                  )}
                  {p.live && (
                    <a href={p.live} className="ghost-link" aria-label={`${p.name} live site`}>
                      Live ↗
                    </a>
                  )}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
