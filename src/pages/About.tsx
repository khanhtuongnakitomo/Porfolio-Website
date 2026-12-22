import type { CSSProperties } from 'react'
import SplitFlapText from '../components/reactbits/SplitFlapText'
import { Link } from '../router'
import { ACADEMICS, CREDENTIALS, JOURNEY, PROFILE, PROJECTS, SIDE_PROJECTS } from '../data'
import { Headline, SectionHead } from '../components/ui'
import { CountUp } from '../components/CountUp'
import { Knob } from '../components/Knob'
import utsLogo from '../assets/logos/uts.svg'
import hcmutLogo from '../assets/logos/hcmut.png'
import { useEffect, useRef, useState } from 'react'
import { HangingCard } from '../components/HangingCard'
import { Film } from '../components/Film'
import { fill, useT } from '../i18n'
import { FloppyDisk, SkillShelf } from '../components/Studio'
import cardFront from '../assets/card/card-front.jpg'
import cardBack from '../assets/card/card-back.jpg'



/* ---------- Introduction: who you are, in one screen ---------- */

function Intro() {
  const t = useT()
  return (
    <section className="intro-hero container-x mt-12 grid items-center gap-12 lg:mt-16 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
      <div>
        {/* The greeting flips in like a departure board (React Bits SplitFlapText), in the headline's own type. */}
        <h1 className="display">
          <span className="block">
            <SplitFlapText
              text={fill(t.about.hello, { name: PROFILE.firstName })}
              tileStyle="minimal"
              textColor="currentColor"
              fontSize="1em"
              fit
              gap={0}
              padTo={0}
              loop={false}
              intro
              order="left"
              charset="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
              flipsPerChar={6}
              flipDuration={0.09}
              stagger={0.05}
            />
          </span>
          <span className="block muted">
            <span className="reveal-line inline-block!" style={{ '--i': 1 } as CSSProperties}>
              {t.about.heroMuted}
            </span>
          </span>
        </h1>
        <p className="body-lg mt-8 max-w-[34em] text-ink-2">{PROFILE.intro}</p>
        <div className="about-hero-actions mt-9 flex flex-wrap items-center gap-3">
          <Link to="/projects" className="pill pill-primary">
            {t.about.seeProjects}
          </Link>
          <Link to="/" section="contact" className="pill pill-secondary">
            {t.contactMe}
          </Link>
          <a href={PROFILE.cv} className="about-hero-actions__cv ghost-link ml-2">
            {t.about.downloadCv}
          </a>
        </div>
      </div>
      {/* Your ID card on its clip, in 2.5D: drag it (within a set range), let go, click to flip it. */}
      <div className="hero-lanyard">
        <HangingCard front={cardFront} back={cardBack} alt={'ID card of ' + PROFILE.name + '. Press to flip.'} label={PROFILE.name} />
      </div>
    </section>
  )
}

/* ---------- At a glance: education and grades on an analog readout, then experience ---------- */


/**
 * The readout's controls work: the big knob is the volume (how high the speaker grille bars bounce), the small
 * one tunes the station (how fast they bounce). Each notch clicks like a radio dial.
 */
function RigControls() {
  const t = useT()
  const [vol, setVol] = useState(0.5)
  const [tune, setTune] = useState(0.4)
  const freq = (88 + tune * 20).toFixed(1)
  return (
    <div className="rig__controls">
      <Knob value={vol} onChange={setVol} detents={10} label={t.about.volume} valueText={fill(t.about.vol, { n: Math.round(vol * 10) })} />
      <Knob value={tune} onChange={setTune} detents={20} label={t.about.tuning} valueText={`FM ${freq}`} small />
      <span className="rig__grille" aria-hidden style={{ '--level': vol, '--speed': `${0.25 + (1 - tune) * 0.9}s` } as CSSProperties}>
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} style={{ '--i': i } as CSSProperties} />
        ))}
      </span>
    </div>
  )
}

function Glance() {
  const t = useT()
  // The readout's animations (grille, LED, year blink) only run while it is on screen.
  const rigRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = rigRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => el.toggleAttribute('data-live', e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const a = ACADEMICS
  /** Team roles, newest first: every role on the journey plus the Alodi hackathon. */
  const experience = JOURNEY.filter((j) => j.kind === 'role' || /Alodi/.test(j.title)).sort((x, y) => +y.year - +x.year || y.month - x.month)
  const prizeCount = CREDENTIALS.filter((c) => c.kind === 'prize').length
  const ledCount = experience.filter((j) => /leader|manager|trưởng nhóm|quản lý/i.test(j.title)).length
  return (
    <section id="glance" aria-labelledby="glance-h" className="container-x section">
      <SectionHead id="glance-h" title={t.about.glance} />
      <div ref={rigRef} className="rig">
        <span className="rig__screw rig__screw--tl" aria-hidden />
        <span className="rig__screw rig__screw--tr" aria-hidden />
        <span className="rig__screw rig__screw--bl" aria-hidden />
        <span className="rig__screw rig__screw--br" aria-hidden />
        <p className="rig__plate" aria-hidden>
          <span>{t.about.record}</span>
          <span className="rig__model">Model KT-25</span>
          <span className="rig__power">
            <span className="rig__led" /> On
          </span>
        </p>
        <div className="rig__body">
          <div className="rig__screen">
            <div className="rig__pane">
              <p className="rig__label">{t.about.education}</p>
              <div className="rig__logos">
                <span className="rig__logo" title="University of Technology Sydney">
                  <img src={utsLogo} alt="UTS" loading="lazy" decoding="async" />
                </span>
                <span className="rig__logo" title="Ho Chi Minh City University of Technology">
                  <img src={hcmutLogo} alt="HCMUT" loading="lazy" decoding="async" />
                </span>
              </div>
              <p className="rig__school">{a.school}</p>
              <p className="rig__line">{a.degree}</p>
              <div className="rig__year">
                <span className="rig__yearnum">
                  {fill(t.about.year, { n: a.year })} <span className="rig__dim">{fill(t.about.of, { n: a.years })}</span>
                </span>
                <span className="rig__track" role="img" aria-label={fill(t.about.yearAria, { n: a.year, total: a.years })}>
                  {Array.from({ length: a.years }, (_, i) => (
                    <span key={i} className={i < a.year - 1 ? 'is-done' : i === a.year - 1 ? 'is-now' : ''} />
                  ))}
                </span>
              </div>
              <dl className="rig__facts">
                <div>
                  <dt>{t.about.studying}</dt>
                  <dd>{a.period}</dd>
                </div>
                <div>
                  <dt>{t.about.campus}</dt>
                  <dd>{a.campus}</dd>
                </div>
              </dl>
            </div>
            <div className="rig__pane rig__pane--grades">
              <p className="rig__label">{t.about.grades}</p>
              <div className="rig__nums">
                <p>
                  <span className="rig__numlabel">
                    WAM <span className="rig__numfull">{t.about.wamFull}</span>
                  </span>
                  <span className="rig__big">
                    <CountUp to={a.wam} decimals={2} />
                  </span>
                  <span className="rig__unit">/ 100</span>
                </p>
                <p>
                  <span className="rig__numlabel">
                    GPA <span className="rig__numfull">{t.about.gpaFull}</span>
                  </span>
                  <span className="rig__big">
                    <CountUp to={a.gpa} decimals={2} delay={150} />
                  </span>
                  <span className="rig__unit">/ 4.0</span>
                </p>
              </div>
              <div className="rig__hd">
                <span className="rig__numlabel">{t.about.hd}</span>
                <span className="rig__meter" role="img" aria-label={fill(t.about.hdOf, { n: a.hd, total: a.subjects })}>
                  {Array.from({ length: a.subjects }, (_, i) => (
                    <span key={i} className={i < a.hd ? 'is-lit' : ''} style={{ '--i': i } as CSSProperties} />
                  ))}
                </span>
                <span className="rig__dim">
                  {fill(t.about.hdOf, { n: a.hd, total: a.subjects })}
                </span>
              </div>
            </div>
          </div>
          <RigControls />
        </div>
      </div>

      <div className="glance-exp mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <p className="glance-exp__stats">
            <span>
              <strong>{experience.length}</strong> {t.about.teamRoles}
            </span>
            <span>
              <strong>{ledCount}</strong> {t.about.teamsLed}
            </span>
            <span>
              <strong>{prizeCount}</strong> {t.about.prizes}
            </span>
          </p>
          <Link to="/journey" className="ghost-link">
            {t.about.fullJourney}
          </Link>
        </div>
        <ol className="glance-exp__list">
          {experience.map((j) => (
            <li key={j.title}>
              <span className="glance-exp__when">{j.when ?? j.year}</span>
              <span>
                <span className="glance-exp__role">{j.title}</span>
                <span className="glance-exp__where">{j.where}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------- The longer version ---------- */

function MoreAboutMe() {
  const t = useT()
  const langs = PROFILE.languages
  return (
    <section id="more" aria-labelledby="more-h" className="container-x section grid items-start gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.4fr]">
      <SectionHead id="more-h" title={t.about.more} />
      <div className="reading space-y-5">
        {PROFILE.bio.map((b, i) => (
          <p key={i}>{b}</p>
        ))}
        <p>
          {fill(t.about.speaks, { langs: `${langs.slice(0, -1).join(', ')} ${t.about.and} ${langs.at(-1)}` })}{' '}
          <Link to="/journey" className="underline underline-offset-4">
            {t.about.journeyLink}
          </Link>
          {t.about.pageAnd}{' '}
          <Link to="/life" className="underline underline-offset-4">
            {t.about.lifeLink}
          </Link>
          .
        </p>
      </div>
    </section>
  )
}

/* ---------- Proof: three projects ---------- */

function ProudOf() {
  const t = useT()
  const featured = PROJECTS.find((p) => p.featured) ?? PROJECTS[0]
  const others = PROJECTS.filter((p) => p !== featured).slice(0, 2)
  const disks = [featured, ...others]
  const trackRef = useRef<HTMLDivElement>(null)
  const [activeDisk, setActiveDisk] = useState(0)
  return (
    <section id="highlights" aria-labelledby="proud-h" className="container-x section">
      <SectionHead
        id="proud-h"
        title={t.about.proud}
        aside={
          <Link to="/projects" className="pill pill-secondary group gap-2">
            {fill(t.about.seeAll, { n: PROJECTS.length + SIDE_PROJECTS.length })}
            <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        }
      />
      <div
        ref={trackRef}
        className="sk-disks"
        data-lenis-prevent-horizontal
        onFocus={({ currentTarget, target }) => {
          if (target.matches(':focus-visible') && currentTarget.scrollWidth > currentTarget.clientWidth) {
            target.scrollIntoView({ block: 'nearest', inline: 'center' })
          }
        }}
        onScroll={({ currentTarget }) => {
          const first = currentTarget.children[0] as HTMLElement
          const second = currentTarget.children[1] as HTMLElement | undefined
          if (second) {
            const step = second.offsetLeft - first.offsetLeft
            if (step > 0) setActiveDisk(Math.min(disks.length - 1, Math.max(0, Math.round(currentTarget.scrollLeft / step))))
          }
        }}
      >
        {disks.map((p, i) => (
          <FloppyDisk key={p.id} p={p} i={i} featured={p === featured} />
        ))}
      </div>
      <div className="sk-disks__positions">
        {disks.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-label={fill(t.about.showProject, { index: i + 1, total: disks.length })}
            aria-current={i === activeDisk ? 'true' : undefined}
            onClick={() => {
              const track = trackRef.current
              const disk = track?.children[i] as HTMLElement | undefined
              if (track && disk) {
                track.scrollTo({
                  left: disk.offsetLeft + (disk.offsetWidth - track.clientWidth) / 2,
                  behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
                })
              }
            }}
          />
        ))}
      </div>
    </section>
  )
}

/* ---------- Skills: four groups of tools ---------- */

function Skills() {
  const t = useT()
  return (
    <section id="skills" aria-labelledby="skills-h" className="container-x section">
      <SectionHead id="skills-h" title={t.about.skills} />
      <SkillShelf />
    </section>
  )
}

export function About() {
  return (
    <>
      <Intro />
      <Film />
      <Glance />
      <MoreAboutMe />
      <ProudOf />
      <Skills />
    </>
  )
}
