import { useState, type CSSProperties } from 'react'
import { Link } from '../router'
import { PROJECTS, SIDE_PROJECTS, type Project, type SideProject } from '../data'
import { Architecture, FilterKeys, Headline, Label, PrizeLine, SectionHead } from '../components/ui'
import { Shot } from '../components/Media'
import { Credentials } from '../components/Credentials'

/** Competition projects are the ones that won something; personal ones are everything else. Each filter hides the other kind. */
type Filter = 'all' | 'personal' | 'competition'
const matches = (f: Filter) => (p: Project | SideProject) => f === 'all' || (f === 'competition' ? !!p.prize : !p.prize)

function Ribbon({ prize }: { prize: NonNullable<Project['prize']> }) {
  const body = (
    <>
      <svg aria-hidden viewBox="0 0 24 24">
        <path d="M12 2l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 15.4 6.8 18.1l1-5.8L3.5 8.2l5.9-.9z" />
      </svg>
      <span>
        {prize.result} <span className="font-medium">· {prize.event}, {prize.year}</span>
      </span>
    </>
  )
  return prize.url ? (
    <a href={prize.url} className="case-file__ribbon hover:brightness-105">
      {body}
    </a>
  ) : (
    <p className="case-file__ribbon">{body}</p>
  )
}

function CaseStudy({ p, n }: { p: Project; n: number }) {
  const flip = n % 2 === 0
  return (
    <article id={p.id} aria-labelledby={`${p.id}-t`} className="border-t border-ink pt-10">
      <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-2">
        <div className={flip ? 'lg:order-2' : ''}>
          <div className="flex items-end gap-5">
            <span aria-hidden className="case-file__num">
              {String(n).padStart(2, '0')}
            </span>
            <Label className="pb-2">
              {p.year} · {p.status}
            </Label>
          </div>
          <h2 id={`${p.id}-t`} className="card-title mt-6">
            {p.name}
          </h2>
          <p className="mt-2 text-[19px] font-medium text-ink-2">{p.tagline}</p>
          <p className="mt-1 text-[15px] text-stamp">{p.role}</p>
          {p.prize && (
            <div className="mt-5">
              <Ribbon prize={p.prize} />
            </div>
          )}
          <p className="body-lg mt-6">{p.summary}</p>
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
        <div className={`px-2 ${flip ? 'lg:order-1' : ''}`}>
          <div className="case-file__pic" style={{ '--tilt': `${flip ? 1.2 : -1.2}deg` } as CSSProperties}>
            <Shot src={p.image} alt={`${p.name} screenshot`} label="Screenshot to come" />
          </div>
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
        <Headline as="h1" className="display" text="Work" muted="What I built, and what it won." reveal />
        <p className="body-lg mt-8 max-w-[34em] text-ink-2">
          Case files first, then smaller builds, then every prize and certificate at the bottom. Pick Competitions to see only what won a prize, or Personal for the rest.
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
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {small.map((p) => (
              <li key={p.id} className="mini-card">
                <div className="mini-card__pic">
                  <Shot src={p.image} alt={`${p.name} screenshot`} />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="data text-stamp">
                    {p.year} · {p.tags.join(', ')}
                  </p>
                  <h3 className="step mt-2">{p.name}</h3>
                  <p className="mt-2 text-ink-2">{p.desc}</p>
                  {p.prize && <PrizeLine prize={p.prize} className="mt-4" />}
                  {(p.code || p.live) && (
                    <span className="mt-auto flex gap-5 pt-5 text-[15px]">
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
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Credentials />
    </>
  )
}
