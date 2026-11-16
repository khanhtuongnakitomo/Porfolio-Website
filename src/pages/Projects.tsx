import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { CREDENTIALS, PROFILE, PROJECTS, SIDE_PROJECTS, type Medal, type Project, type SideProject } from '../data'
import { fill, useT } from '../i18n'
import { Schematic, FilterKeys, Headline, Label, PrizeLine, SectionHead } from '../components/ui'
import { Clip, Shot } from '../components/Media'
import ReflectiveCard from '../components/reactbits/ReflectiveCard'
import { whenSettled } from '../fx/PageTransition'
import { Credentials } from '../components/Credentials'
import { Tilt } from '../components/Tilt'
import { CardDrawer } from '../components/CardDrawer'
import { WorkDock, type DockItem } from '../components/WorkDock'

/** Competition projects are the ones that won something; personal ones are everything else. Each filter hides the other kind. */
type Filter = 'all' | 'personal' | 'competition'
const matches = (f: Filter) => (p: Project | SideProject) => f === 'all' || (f === 'competition' ? !!p.prize : !p.prize)

/** Metal the plate is cast in: gold for a win, bronze for 3rd, steel for everything else. */
const plateTint = (medal?: Medal) => (medal === 'gold' ? '#f3d27a' : medal === 'bronze' ? '#e6b28c' : '#ffffff')

/**
 * The prize as an engraved metal name plate (React Bits ReflectiveCard, light metal): it tilts toward
 * the cursor and catches the light. Four screws hold it on; the result is engraved large, the event small.
 */
/**
 * The WebGL plate is costly to start (its own renderer and shaders, about 100ms each), so each plate first
 * shows as a plain CSS metal plate and only switches to the live one once it is near the screen, the page
 * transition has lifted and the browser is idle, one plate at a time. That keeps the transition into Work smooth.
 */
function useLiveWhenIdle<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [live, setLive] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let cancel = () => {}
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        cancel = whenSettled(() => setLive(true))
      },
      { rootMargin: '200px 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancel()
    }
  }, [])
  return [ref, live] as const
}

function NamePlate({ prize }: { prize: NonNullable<Project['prize']> }) {
  const t = useT()
  const [ref, live] = useLiveWhenIdle<HTMLDivElement>()
  const face = (
    <>
      <span className="name-plate__screw name-plate__screw--tl" />
      <span className="name-plate__screw name-plate__screw--tr" />
      <span className="name-plate__screw name-plate__screw--bl" />
      <span className="name-plate__screw name-plate__screw--br" />
      <span className="name-plate__result">{prize.result}</span>
      <span className="name-plate__event">
        {prize.event}, {prize.year}
      </span>
    </>
  )
  const plate = !live ? (
    <div className="name-plate name-plate--static" style={{ '--tint': plateTint(prize.medal) } as CSSProperties}>
      <div className="reflective-card__content">{face}</div>
    </div>
  ) : (
    <ReflectiveCard
      theme="light"
      tint={plateTint(prize.medal)}
      width="100%"
      height={104}
      radius={10}
      metalness={0.9}
      roughness={0.45}
      blurStrength={8}
      bevel={3}
      glare={0.45}
      tiltStrength={7}
      intro={false}
      className="name-plate"
    >
      {face}
    </ReflectiveCard>
  )
  return prize.url ? (
    <a href={prize.url} className="name-plate__link" aria-label={fill(t.work.plateAria, { result: prize.result, event: prize.event, year: prize.year })}>
      <div ref={ref}>{plate}</div>
    </a>
  ) : (
    <div ref={ref} role="img" aria-label={`${prize.result}, ${prize.event} ${prize.year}`} className="name-plate__link">
      {plate}
    </div>
  )
}

function CaseStudy({ p, n }: { p: Project; n: number }) {
  const t = useT()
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
              {p.when}
              {(p.prize?.event ?? p.event) && ` · ${p.prize?.event ?? p.event}`}
            </Label>
          </div>
          <h2 id={`${p.id}-t`} className="card-title mt-6">
            {p.name}
          </h2>
          <p className="mt-2 text-[19px] font-medium text-ink-2">{p.tagline}</p>
          <p className="mt-1 text-[15px] text-stamp">{p.role}</p>
          {p.prize && (
            <div className="mt-6 max-w-[460px]">
              <NamePlate prize={p.prize} />
            </div>
          )}
          <p className="body-lg mt-6">{p.summary}</p>
          <div className="mt-5 border-t border-line pt-5">
            <Label className="mb-2">{t.work.result}</Label>
            <p className="text-[18px] font-semibold">{p.outcome}</p>
          </div>
          <ul className="mt-6 flex flex-wrap gap-1.5" aria-label={t.work.builtWith}>
            {p.stack.map((s) => (
              <li key={s} className="tag-outline">
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div className={`px-2 ${flip ? 'lg:order-1' : ''}`}>
          <div className="relative">
            <div className="case-file__pic" style={{ '--tilt': `${flip ? 1.2 : -1.2}deg` } as CSSProperties}>
              {p.video ? (
                <Clip src={p.video.src} poster={p.video.poster} alt={fill(t.work.demoClip, { name: p.name })} />
              ) : (
                <Shot src={p.image} alt={p.name} label={t.work.screenshotSoon} />
              )}
            </div>
            {/* A second photo, pinned beside the main picture like a print. With a clip, the photos move here. */}
            {(p.video ? (p.extra ?? p.image) : p.extra) && (
              <img
                src={p.video ? (p.extra ?? p.image) : p.extra}
                alt={fill(t.work.teamPhoto, { name: p.name })}
                loading="lazy"
                className={`case-file__print ${flip ? 'case-file__print--left' : ''}`}
              />
            )}
          </div>
        </div>
      </div>

      <div className="mt-12">
        <Schematic blocks={p.blocks} label={p.name} n={n} note={p.note} />
      </div>

      <div className="mt-10 grid gap-x-16 gap-y-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h3 className="stamp mb-3 text-stamp">{t.work.details}</h3>
          <dl className="ruled">
            {p.spec.map(([k, v]) => (
              <div key={k} className="grid-cols-[150px_1fr]! max-md:grid-cols-1!">
                <dt className="text-[15px] text-stamp">{k}</dt>
                <dd className="max-md:col-start-1!">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        {/* Only the live demo is linked; code repositories are not shown. */}
        {p.demo && (
          <div className="lg:pt-9">
            <h3 className="stamp mb-3 text-stamp">{t.work.seeIt}</h3>
            <a href={p.demo} target="_blank" rel="noreferrer" className="pill pill-sm pill-primary gap-2">
              {t.work.openDemo}
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M7 17L17 7M9 7h8v8" />
              </svg>
            </a>
          </div>
        )}
      </div>
    </article>
  )
}

export function Projects() {
  const t = useT()
  const [filter, setFilter] = useState<Filter>('all')
  const all = [...PROJECTS, ...SIDE_PROJECTS]
  const cases = PROJECTS.filter(matches(filter))
  const small = [...SIDE_PROJECTS].filter(matches(filter)).sort((a, b) => +b.year - +a.year)
  // The dock lists what is on the page right now, so it follows the filter.
  const dock: DockItem[] = [
    ...cases.map((p) => ({
      id: p.id,
      label: p.name,
      kind: 'disk' as const,
      num: String(PROJECTS.indexOf(p) + 1).padStart(2, '0'),
      color: p.featured ? '#c43d18' : '#4a4545',
    })),
    ...(small.length ? [{ id: 'side-projects', label: t.work.smaller, kind: 'builds' as const }] : []),
    { id: 'prizes', label: t.dock.prizes, kind: 'prizes' },
    { id: 'certificates', label: t.dock.certificates, kind: 'certs' },
    { id: 'work-top', label: t.dock.top, kind: 'top' },
  ]

  return (
    <>
      <section id="work-top" className="container-x mt-12 grid items-end gap-10 lg:mt-16 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <Headline as="h1" className="display" text={t.work.title} muted={t.work.muted} reveal />
          <p className="body-lg mt-8 max-w-[34em] text-ink-2">{t.work.intro}</p>
          <div className="mt-9">
            <FilterKeys
              label={t.work.filter}
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: t.work.all, count: all.length },
                {
                  value: 'personal',
                  label: t.work.personal,
                  count: all.filter(matches('personal')).length,
                },
                {
                  value: 'competition',
                  label: t.work.competitions,
                  count: all.filter(matches('competition')).length,
                },
              ]}
            />
          </div>
        </div>
        <div className="hidden lg:block">
          <CardDrawer
            cv={PROFILE.cv}
            cards={[
              { id: PROJECTS[0].id, label: t.drawer.caseFiles, count: PROJECTS.length, tone: 'green' },
              { id: 'side-projects', label: t.drawer.builds, count: SIDE_PROJECTS.length, tone: 'blue' },
              { id: 'prizes', label: t.drawer.prizes, count: CREDENTIALS.filter((c) => c.kind === 'prize').length, tone: 'gold' },
              { id: 'certificates', label: t.drawer.certs, count: CREDENTIALS.filter((c) => c.kind === 'certificate').length, tone: 'grey' },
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
          <SectionHead id="side-h" title={t.work.smaller} />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {small.map((p) => (
              <li key={p.id}>
                <Tilt>
                  <div className="mini-card">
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
                      {p.live && (
                        <span className="mt-auto flex gap-5 pt-5 text-[15px]">
                          <a href={p.live} className="ghost-link" aria-label={fill(t.work.liveDemoAria, { name: p.name })}>
                            {t.work.liveDemo}
                          </a>
                        </span>
                      )}
                    </div>
                  </div>
                </Tilt>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Credentials />
      <WorkDock items={dock} startAfter="work-top" hideAt="contact" />
    </>
  )
}
