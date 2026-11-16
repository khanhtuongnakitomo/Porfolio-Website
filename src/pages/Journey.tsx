import { useState } from 'react'
import { JOURNEY, PROFILE, type JourneyKind } from '../data'
import { FilterKeys, Headline } from '../components/ui'
import { Proof } from '../components/Media'
import { Link } from '../router'

/**
 * Journey: how I grew as a student and developer, year by year. Terms, the roles I took on in teams,
 * and the moments that changed something. Prizes and certificates live at the bottom of the Work page.
 */
const KIND: Record<JourneyKind, string> = {
  study: 'Study',
  role: 'Team role',
  milestone: 'Milestone',
}

type Filter = 'all' | JourneyKind

// Newest first, by year and then month.
const sorted = [...JOURNEY].sort((a, b) => +b.year - +a.year || b.month - a.month)
const years = [...new Set(sorted.map((j) => j.year))]

export function Journey() {
  const [filter, setFilter] = useState<Filter>('all')
  const items = sorted.filter((j) => filter === 'all' || j.kind === filter)
  const count = (k: JourneyKind) => JOURNEY.filter((j) => j.kind === k).length

  return (
    <>
      <section className="container-x mt-12 lg:mt-16">
        <Headline as="h1" className="display" text="Journey" muted="From first term to leading teams." reveal />
        <p className="body-lg mt-8 max-w-[34em] text-ink-2">
          What I studied each term, the roles I took on in teams, and what each step taught me, newest first. Prizes and certificates are at the
          bottom of{' '}
          <Link to="/projects" section="prizes" className="underline underline-offset-4">
            my work
          </Link>
          , and the{' '}
          <a href={PROFILE.cv} className="underline underline-offset-4">
            full CV is here as a PDF
          </a>
          .
        </p>
        <div className="mt-9">
          <FilterKeys
            label="Show on the timeline"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'Everything', count: JOURNEY.length },
              { value: 'study', label: 'Study', count: count('study') },
              { value: 'role', label: 'Team roles', count: count('role') },
              { value: 'milestone', label: 'Milestones', count: count('milestone') },
            ]}
          />
        </div>
      </section>

      <section aria-label="Timeline" className="container-x section space-y-16">
        {years.map((y) => {
          const inYear = items.filter((j) => j.year === y)
          if (!inYear.length) return null
          return (
            <div key={y} className="grid gap-x-16 gap-y-6 lg:grid-cols-[200px_1fr]">
              <h2 className="journey-year">{y}</h2>
              <ol className="journey-line">
                {inYear.map((j) => (
                  <li key={j.title} className="journey-item" data-kind={j.kind}>
                    <span className="journey-dot" aria-hidden />
                    <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
                      <div className="min-w-0 max-w-[40em] flex-1">
                        <p className="text-[14px] font-semibold text-stamp">
                          {KIND[j.kind]} <span className="data font-normal">· {j.when ?? j.year}</span>
                        </p>
                        <h3 className="step mt-1.5">{j.title}</h3>
                        <p className="mt-1 text-[15px] font-medium text-ink-2">{j.where}</p>
                        <p className="mt-3 text-ink-2">{j.detail}</p>
                        {j.learned && (
                          <p className="journey-learned mt-4">
                            <span className="font-semibold text-ink">I learned:</span> {j.learned}
                          </p>
                        )}
                      </div>
                      {j.proof && <Proof src={j.proof} title={j.title} className="aspect-[4/3] w-[160px] shrink-0" />}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )
        })}
      </section>
    </>
  )
}
