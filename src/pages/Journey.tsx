import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { JOURNEY, PROFILE, type JourneyKind } from '../data'
import { FilterKeys, Headline } from '../components/ui'
import { Proof } from '../components/Media'
import { Link } from '../router'
import { useT } from '../i18n'

/** Small hand-drawn doodles for the margin, one per year, in rotation. */
const DOODLES = [
  // star burst
  'M24 4l4 13 13 1-10 8 4 13-11-8-11 8 4-13-10-8 13-1z',
  // loop arrow
  'M6 34C14 10 40 6 42 22C44 36 24 38 22 26C20 14 36 8 46 14M40 8l7 6-8 5',
  // light bulb
  'M24 6a12 12 0 0 0-7 22c2 2 3 4 3 6h8c0-2 1-4 3-6a12 12 0 0 0-7-22zM20 38h8M21 43h6',
]

/**
 * Scroll decoration: each year's line fills like a pencil stroke as you read down it, and a paper plane
 * rides the tip of the stroke you are on. Sets --fill on every .journey-line.
 */
function useTrail() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    let raf = 0
    const update = () => {
      raf = 0
      const mid = innerHeight * 0.55
      root.querySelectorAll<HTMLElement>('.journey-line').forEach((line) => {
        const r = line.getBoundingClientRect()
        const fill = Math.min(1, Math.max(0, (mid - r.top) / Math.max(1, r.height)))
        line.style.setProperty('--fill', fill.toFixed(3))
        line.toggleAttribute('data-active', fill > 0 && fill < 1)
      })
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
    }
  }, [])
  return ref
}

/**
 * Journey: how I grew as a student and developer, year by year. Terms, the roles I took on in teams,
 * and the moments that changed something. Prizes and certificates live at the bottom of the Work page.
 */

type Filter = 'all' | JourneyKind


export function Journey() {
  const trail = useTrail()
  const t = useT()
  const KIND: Record<JourneyKind, string> = t.journey.kind
  // Oldest first: from the first term to now, by year and then month.
  const sorted = [...JOURNEY].sort((a, b) => +a.year - +b.year || a.month - b.month)
  const years = [...new Set(sorted.map((j) => j.year))]
  const [filter, setFilter] = useState<Filter>('all')
  const items = sorted.filter((j) => filter === 'all' || j.kind === filter)
  const count = (k: JourneyKind) => JOURNEY.filter((j) => j.kind === k).length

  return (
    <>
      <section className="container-x mt-12 lg:mt-16">
        <Headline as="h1" className="display" text={t.journey.title} muted={t.journey.muted} reveal />
        <p className="body-lg mt-8 max-w-[34em] text-ink-2">
          {t.journey.intro1}{' '}
          <Link to="/projects" section="prizes" className="underline underline-offset-4">
            {t.journey.myWork}
          </Link>
          {t.journey.intro2}{' '}
          <a href={PROFILE.cv} className="underline underline-offset-4">
            {t.journey.cvLink}
          </a>
          .
        </p>
        <div className="mt-9">
          <FilterKeys
            label={t.journey.filter}
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: t.journey.everything, count: JOURNEY.length },
              { value: 'study', label: t.journey.study, count: count('study') },
              { value: 'role', label: t.journey.roles, count: count('role') },
              { value: 'milestone', label: t.journey.milestones, count: count('milestone') },
            ]}
          />
        </div>
      </section>

      <section ref={trail} aria-label={t.journey.timeline} className="container-x section space-y-16">
        {years.map((y, yi) => {
          const inYear = items.filter((j) => j.year === y)
          if (!inYear.length) return null
          return (
            <div key={y} className="grid gap-x-16 gap-y-6 lg:grid-cols-[200px_1fr]">
              <div className="journey-yearcol">
                <h2 className="journey-year">{y}</h2>
                <svg className="journey-doodle" viewBox="0 0 50 50" aria-hidden style={{ '--tilt': `${yi % 2 ? 8 : -6}deg` } as CSSProperties}>
                  <path d={DOODLES[yi % DOODLES.length]} />
                </svg>
              </div>
              <ol className="journey-line">
                <span className="journey-plane" aria-hidden>
                  <svg viewBox="0 0 24 24">
                    <path d="M2 11l19-8-6 19-4-8z" />
                    <path d="M11 14l10-11" />
                  </svg>
                </span>
                {inYear.map((j) => (
                  <li key={j.title} className="journey-item" data-kind={j.kind}>
                    <span className="journey-dot" aria-hidden />
                    <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
                      <div className="min-w-0 max-w-[40em] flex-1 max-md:basis-full">
                        <p className="text-[14px] font-semibold text-ink-2">
                          {KIND[j.kind]} <span className="data font-normal">· {j.when ?? j.year}</span>
                        </p>
                        <h3 className="step mt-1.5">{j.title}</h3>
                        <p className="mt-1 text-[15px] font-medium text-ink-2">{j.where}</p>
                        <p className="mt-3 text-ink-2">{j.detail}</p>
                        {j.learned && (
                          <aside className="journey-note mt-5">
                            <span className="journey-note__label">{t.journey.learned}</span>
                            <p>{j.learned}</p>
                          </aside>
                        )}
                      </div>
                      {j.photos?.length ? (
                        <div className="journey-prints">
                          {j.photos.map((src, pi) => (
                            <figure key={src} className="journey-print" style={{ '--r': `${pi % 2 ? 5 : -4}deg` } as CSSProperties}>
                              <span className="journey-tape" aria-hidden />
                              <img src={src} alt="" loading="lazy" decoding="async" />
                            </figure>
                          ))}
                        </div>
                      ) : (
                        j.proof && <Proof src={j.proof} title={j.title} className="aspect-[4/3] w-[160px] shrink-0" />
                      )}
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
