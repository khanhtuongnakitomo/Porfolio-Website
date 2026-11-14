import { AWARDS, JOURNEY, LOG, PROFILE } from '../data'
import { Headline, SectionHead, Stamp } from '../components/ui'

function Portrait() {
  return (
    <figure className="hero-frame">
      <div className="well aspect-[4/5]">
        {PROFILE.photo ? (
          <img src={PROFILE.photo} alt={`Portrait of ${PROFILE.name}`} className="h-full w-full object-cover grayscale" />
        ) : (
          <div className="flex h-full flex-col justify-between p-4">
            <p className="stamp text-well-muted">PORTRAIT · SET PROFILE.PHOTO</p>
            <p className="screen-title text-on-well">{PROFILE.initials}</p>
          </div>
        )}
      </div>
      <figcaption className="stamp px-1 pt-3 text-stamp">{PROFILE.location}</figcaption>
    </figure>
  )
}

export function About() {
  const metrics: [string, string][] = [
    [String(PROFILE.years), 'YEARS BUILDING'],
    [PROFILE.shipped, 'PRODUCTS SHIPPED'],
    [String(AWARDS.length), 'AWARDS'],
  ]
  return (
    <>
      {/* Cover (§8.17) */}
      <section className="container-x mt-[30px]">
        <Stamp className="mb-6">ABOUT · {PROFILE.role}</Stamp>
        <Headline as="h1" className="display" text={'Still starts\nwith a'} serif="pen." reveal />
        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2">
          <li className="stamp text-stamp">ROLE · {PROFILE.role}</li>
          <li className="stamp text-stamp">BASE · {PROFILE.location.split('·')[0].trim()}</li>
          <li className="stamp text-stamp">SPEAKS · {PROFILE.languages.join(' · ')}</li>
        </ul>
      </section>

      <section className="container-x section grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-16">
        <div className="reading space-y-5">
          {PROFILE.bio.map((b, i) => (
            <p key={i}>{b}</p>
          ))}
          <blockquote className="heading-sm mt-12! border-t border-ink pt-6">
            AI speeds it up. It doesn't <span className="serif">decide.</span>
          </blockquote>
        </div>
        <div className="max-w-[340px]">
          <Portrait />
        </div>
      </section>

      {/* Metrics row: real numbers only. */}
      <section aria-label="In numbers" className="container-x section">
        <dl className="grid grid-cols-1 gap-6 border-t border-ink pt-6 sm:grid-cols-3">
          {metrics.map(([n, l]) => (
            <div key={l} className="flex flex-col-reverse">
              <dt className="stamp mt-3 text-stamp">{l}</dt>
              <dd className="card-title tabular">{n}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="experience" className="container-x section">
        <SectionHead stamp="EXPERIENCE · NEWEST FIRST" text="Where I've" serif="worked" />
        <ol className="ruled">
          {LOG.map((l) => (
            <li key={l.when}>
              <span className="stamp tabular text-stamp">{l.when.split(' ')[0]}</span>
              <p className="step">
                {l.what}
                <span className="mt-1 block text-[15px] font-medium text-ink-2">@ {l.where}</span>
                <span className="stamp mt-2 block font-normal text-stamp">{l.when}</span>
              </p>
              <p className="text-ink-2">{l.detail}</p>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-ink-2">Full CV on request.</p>
      </section>

      <section id="milestones" className="container-x section">
        <SectionHead stamp="TIMELINE · SINCE 2016" text="The road so" serif="far" />
        <ol className="ruled">
          {JOURNEY.map((j) => (
            <li key={j.year + j.title}>
              <span className="stamp tabular text-stamp">{j.year}</span>
              <p className="step">{j.title}</p>
              <p className="text-ink-2">{j.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
