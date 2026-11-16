import { useState } from 'react'
import { JOURNEY, PROFILE, type JourneyItem, type JourneyKind } from '../data'
import { FilterKeys, Headline } from '../components/ui'

const KIND: Record<JourneyKind, string> = {
  work: 'Work',
  study: 'Study',
  milestone: 'Milestone',
  certificate: 'Certificate',
  award: 'Award',
}

type Filter = 'all' | 'work' | 'learning' | 'moments'
const GROUP: Record<Exclude<Filter, 'all'>, JourneyKind[]> = {
  work: ['work'],
  learning: ['study', 'certificate'],
  moments: ['milestone', 'award'],
}

// Newest first; within a year, ongoing roles before one-off events.
const sorted = [...JOURNEY].sort((a, b) => +b.year - +a.year || (b.to === 'now' ? 1 : 0) - (a.to === 'now' ? 1 : 0))

function span(j: JourneyItem) {
  if (!j.to) return null
  return j.to === 'now' ? `${j.year} to now` : `${j.year} to ${j.to}`
}

export function Journey() {
  const [filter, setFilter] = useState<Filter>('all')
  const items = sorted.filter((j) => filter === 'all' || GROUP[filter].includes(j.kind))
  const count = (f: Exclude<Filter, 'all'>) => JOURNEY.filter((j) => GROUP[f].includes(j.kind)).length

  return (
    <>
      <section className="container-x mt-12 lg:mt-16">
        <Headline as="h1" className="display" text="Journey" muted="Where I’ve worked and what I’ve learned." reveal />
        <p className="body-lg mt-8 max-w-[34em] text-ink-2">
          Jobs, study, certificates and the moments in between, newest first. The{' '}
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
              { value: 'work', label: 'Work', count: count('work') },
              { value: 'learning', label: 'Study and certificates', count: count('learning') },
              { value: 'moments', label: 'Milestones', count: count('moments') },
            ]}
          />
        </div>
      </section>

      <section aria-label="Timeline" className="container-x section">
        <ol className="ruled">
          {items.map((j) => (
            <li key={j.year + j.title}>
              <span className="data text-stamp">{j.year}</span>
              <div>
                <p className="step">{j.title}</p>
                <p className="mt-1 text-[15px] font-medium text-ink-2">{j.where}</p>
                <p className="mt-2 text-[14px] font-semibold text-stamp">
                  {KIND[j.kind]}
                  {span(j) && <span className="data font-normal"> · {span(j)}</span>}
                </p>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                <p className="text-ink-2">{j.detail}</p>
                {j.url && (
                  <a href={j.url} className="ghost-link text-[15px]" aria-label={`Verify ${j.title}`}>
                    Verify
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
