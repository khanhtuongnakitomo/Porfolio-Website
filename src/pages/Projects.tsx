import { useState } from 'react'
import { Link } from '../router'
import { PROJECTS, SIDE_PROJECTS, type Project, type SideProject } from '../data'
import { Architecture, FilterKeys, Headline, Label, PrizeLine, SectionHead } from '../components/ui'

type Filter = 'all' | 'personal' | 'competition'
const isPersonal = (p: Project | SideProject) => ('personal' in p ? !!p.personal : true)
const matches = (f: Filter) => (p: Project | SideProject) => f === 'all' || (f === 'personal' ? isPersonal(p) : !!p.prize)

function CaseStudy({ p, n }: { p: Project; n: number }) {
  return (
    <article id={p.id} aria-labelledby={`${p.id}-t`} className="border-t border-ink pt-10">
      <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <Label>
            {p.year} · {p.role} · {p.status}
          </Label>
          <h2 id={`${p.id}-t`} className="card-title mt-4">
            {p.name}
          </h2>
          <p className="mt-2 text-[19px] font-medium text-ink-2">{p.tagline}</p>
          {p.prize && <PrizeLine prize={p.prize} className="mt-5" />}
        </div>
        <div>
          <p className="body-lg">{p.summary}</p>
          <div className="mt-5 border-t border-line pt-5">
            <Label className="mb-2">Result</Label>
            <p className="text-[18px] font-semibold">{p.outcome}</p>
          </div>
          <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Built with">
            {p.stack.map((s) => (
              <li key={s} className="tag-outline">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <figure className="mt-10">
        <div className="hero-frame">
          <div className="well">
            <Architecture blocks={p.blocks} label={p.name} />
          </div>
        </div>
        <figcaption className="mt-3 text-[14px] text-stamp">
          Figure {n}. How {p.name} fits together. {p.note}
        </figcaption>
      </figure>

      <div className="mt-10 grid gap-x-16 gap-y-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h3 className="stamp mb-3 text-stamp">Details</h3>
          <dl className="ruled">
            {p.spec.map(([k, v]) => (
              <div key={k} className="grid-cols-[150px_1fr]! max-md:grid-cols-1!">
                <dt className="text-[15px] text-stamp">{k}</dt>
                <dd className="max-md:col-start-1!">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="lg:pt-9">
          <p className="text-ink-2">The code is private. I’m happy to walk through it on a call.</p>
          <Link to="/projects" section="contact" className="ghost-link mt-4">
            Ask for a walkthrough
          </Link>
        </div>
      </div>
    </article>
  )
}

export function Projects() {
  const [filter, setFilter] = useState<Filter>('all')
  const all = [...PROJECTS, ...SIDE_PROJECTS]
  const cases = PROJECTS.filter(matches(filter))
  const small = [...SIDE_PROJECTS].filter(matches(filter)).sort((a, b) => +b.year - +a.year)

  return (
    <>
      <section className="container-x mt-12 lg:mt-16">
        <Headline as="h1" className="display" text="Projects" muted="What I built, and the prizes some of it won." reveal />
        <p className="body-lg mt-8 max-w-[34em] text-ink-2">
          Longer case studies first, then smaller builds. Competition entries show what they won.
        </p>
        <div className="mt-9">
          <FilterKeys
            label="Show projects"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All', count: all.length },
              { value: 'personal', label: 'Personal', count: all.filter(matches('personal')).length },
              { value: 'competition', label: 'Competitions', count: all.filter(matches('competition')).length },
            ]}
          />
        </div>
      </section>

      {cases.length > 0 && (
        <div className="container-x section space-y-20">
          {cases.map((p) => (
            <CaseStudy key={p.id} p={p} n={PROJECTS.indexOf(p) + 1} />
          ))}
        </div>
      )}

      {small.length > 0 && (
        <section id="side-projects" aria-labelledby="side-h" className="container-x section">
          <SectionHead id="side-h" title="Smaller builds" />
          <ul className="ruled">
            {small.map((p) => (
              <li key={p.id}>
                <span className="data text-stamp">{p.year}</span>
                <div>
                  <p className="step">{p.name}</p>
                  <p className="mt-1 text-[14px] font-medium text-stamp">{p.tags.join(', ')}</p>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                  <div>
                    <p className="text-ink-2">{p.desc}</p>
                    {p.prize && <PrizeLine prize={p.prize} className="mt-3" />}
                  </div>
                  <span className="flex gap-5 text-[15px]">
                    {p.code && (
                      <a href={p.code} className="ghost-link" aria-label={`${p.name} source code`}>
                        Code
                      </a>
                    )}
                    {p.live && (
                      <a href={p.live} className="ghost-link" aria-label={`${p.name} live site`}>
                        Live site
                      </a>
                    )}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
