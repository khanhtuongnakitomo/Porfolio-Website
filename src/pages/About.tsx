import type { CSSProperties } from 'react'
import SplitFlapText from '../components/reactbits/SplitFlapText'
import { Link } from '../router'
import { PROFILE, PROJECTS, SKILLS } from '../data'
import { Headline, Label, SectionHead } from '../components/ui'
import { FloppyDisk, IdCard, StickerLid } from '../components/Studio'

const featured = PROJECTS.find((p) => p.featured) ?? PROJECTS[0]
const others = PROJECTS.filter((p) => p !== featured).slice(0, 2)

/* ---------- Introduction: who you are, in one screen ---------- */

function Intro() {
  return (
    <section className="container-x mt-12 grid items-center gap-12 lg:mt-16 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
      <div>
        {/* The greeting flips in like a departure board (React Bits SplitFlapText), in the headline's own type. */}
        <h1 className="display">
          <span className="block">
            <SplitFlapText
              text={`Hi, I’m ${PROFILE.firstName}.`}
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
              I build software small teams rely on.
            </span>
          </span>
        </h1>
        <p className="body-lg mt-8 max-w-[34em] text-ink-2">{PROFILE.intro}</p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link to="/projects" className="pill pill-primary">
            See my projects
          </Link>
          <Link to="/" section="contact" className="pill pill-secondary">
            Contact me
          </Link>
          <a href={PROFILE.cv} className="ghost-link ml-2">
            Download CV
          </a>
        </div>
      </div>
      <IdCard />
    </section>
  )
}

/* ---------- The longer version ---------- */

function MoreAboutMe() {
  return (
    <section id="more" aria-labelledby="more-h" className="container-x section grid items-start gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.4fr]">
      <SectionHead id="more-h" title="A bit more about me" />
      <div className="reading space-y-5">
        {PROFILE.bio.map((b, i) => (
          <p key={i}>{b}</p>
        ))}
        <p>
          I speak {PROFILE.languages.slice(0, -1).join(', ')} and {PROFILE.languages.at(-1)}. The rest of the story is on{' '}
          <Link to="/journey" className="underline underline-offset-4">
            my journey
          </Link>{' '}
          page, and what I do outside work is on{' '}
          <Link to="/life" className="underline underline-offset-4">
            Life
          </Link>
          .
        </p>
      </div>
    </section>
  )
}

/* ---------- Proof: three projects ---------- */

function ProudOf() {
  return (
    <section id="highlights" aria-labelledby="proud-h" className="container-x section">
      <SectionHead
        id="proud-h"
        title="Projects I’m proud of"
        aside={
          <Link to="/projects" className="ghost-link">
            All projects
          </Link>
        }
      />
      <div className="sk-disks">
        {[featured, ...others].map((p, i) => (
          <FloppyDisk key={p.id} p={p} i={i} featured={p === featured} />
        ))}
      </div>
    </section>
  )
}

/* ---------- Skills: toolbox + two honest lists ---------- */

function Skills() {
  const groups: [string, string[]][] = [
    ['I use these every day', SKILLS.daily],
    ['I’ve shipped products with', SKILLS.shipped],
  ]
  return (
    <section id="skills" aria-labelledby="skills-h" className="container-x section">
      <SectionHead id="skills-h" title="What I build with" />
      <StickerLid />
      <div className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
        {groups.map(([title, items]) => (
          <div key={title}>
            <Label className="mb-3 border-b border-ink pb-3">{title}</Label>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[17px]">
              {items.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

export function About() {
  return (
    <>
      <Intro />
      <MoreAboutMe />
      <ProudOf />
      <Skills />
    </>
  )
}
