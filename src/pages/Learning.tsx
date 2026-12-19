import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Headline } from '../components/ui'
import { Proof } from '../components/Media'
import { useLang } from '../i18n'
import { scrollToSection } from '../router'
import home from '../assets/shots/weat-home.png'
import stores from '../assets/shots/weat-stores.png'
import assistant from '../assets/shots/weat-assistant.png'
import cs50x from '../assets/certs/cs50x.png'
import prompting from '../assets/certs/ai-prompting-for-everyone.png'
import ethicsOfAI from '../assets/certs/ethics-of-ai.png'
import cybersecurity from '../assets/certs/cs50-cybersecurity.png'
import { learningCopy } from './learningCopy'
import './learning.css'

const useCopy = () => learningCopy[useLang()]
type GoalId = keyof typeof learningCopy.en.goals
const sections = ['ethics', 'access', 'tools', 'ai', 'certificates', 'now', 'next'] as const
type SectionId = (typeof sections)[number]

// These IDs match the report and the separate evidence portfolio.
const certificates = [
  { id: 'C1', goal: 'tools', title: 'CS50x', issuer: 'Harvard CS50', image: cs50x, date: '2026' },
  { id: 'C2', goal: 'ai', title: 'AI Prompting for Everyone', issuer: 'DeepLearning.AI', image: prompting, date: '2026-06-29' },
  { id: 'C3', goal: 'ethics', title: 'Ethics of AI', issuer: '101 Blockchains', image: ethicsOfAI, date: '2026-10-20' },
  { id: 'C4', goal: 'access', title: 'CS50’s Introduction to Cybersecurity', issuer: 'HarvardX / edX', image: cybersecurity, date: '2026-11-10' },
] as const

function jump(id: SectionId | null) {
  document.getElementById(id ?? 'main')?.focus({ preventScroll: true })
  scrollToSection(id, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth')
}

function CopyLink() {
  const t = useCopy()
  const url = new URL('/43030', window.location.origin).href
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(window.location.hostname)
  const [state, setState] = useState<'ready' | 'copied' | 'manual'>('ready')
  useEffect(() => {
    if (state !== 'copied') return
    const timer = setTimeout(() => setState('ready'), 3500)
    return () => clearTimeout(timer)
  }, [state])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setState('copied')
    } catch {
      setState('manual')
    }
  }
  return (
    <>
      <button type="button" className="pill pill-secondary" onClick={copy}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2" />
        </svg>
        <span aria-live="polite">{state === 'copied' ? t.copied : t.copy}</span>
      </button>
      {state === 'manual' && (
        <label className="basis-full pt-3 text-sm">
          {t.manual}
          <input className="mt-2 block w-full border border-frame bg-surface p-2" readOnly value={url} onFocus={e => e.target.select()} />
        </label>
      )}
      {local && state !== 'ready' && <span role="status" className="basis-full text-sm text-ink-2">{t.local}</span>}
    </>
  )
}

/** The notebook cover is a sketch of the two locations in the regression test. */
function Notebook() {
  const t = useCopy()
  return (
    <button className="study-book" type="button" onClick={() => jump('tools')} aria-label={t.openNote} title={t.openNote}>
      <span className="study-page" aria-hidden>
        <span className="study-spiral">{Array.from({ length: 13 }, (_, i) => <i key={i} />)}</span>
        <span className="study-label data"><span>UTS</span> <span>2026</span></span>
        <span className="study-number">43030</span>
        <svg className="study-map" viewBox="0 0 300 186" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* The two dashed paths deliberately end at the same door. */}
          <path d="M33 125C46 94 87 130 113 119Q133 110 145 96M264 113C209 87 251 155 189 132C166 124 179 109 153 97" strokeDasharray="5 7" />
          <path d="M107 52l1 40 87 2V52M115 61v24l30 1V61zm41 31V61l26-1v32M163 75v5M119 75l9-9m-4 13 10-10M107 28l1-16 86 1v16" />
          <path d="M108 28l86 1 9 18-104-1zM99 46q0 16 15 5 8 10 16 0 7 10 15 0 8 11 16 0 8 11 16 0 8 10 14 0 12 10 12-4" fill="var(--accent)" />
          <path d="M119 29l-6 17m17-17-3 17m14-16-1 15m14-15v16m13-16 2 16m10-16 5 16m-64-26 5 1M175 20l6 1M88 27l-9-5M88 39l-11 1m138-12 8-6m-7 17 9 2" />
          <text x="150" y="25" fontSize="14" textAnchor="middle" fontWeight="700" fill="currentColor" stroke="none">weat</text>
          {[ [33, 127], [265, 113] ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <ellipse cy="3" rx="10" ry="2" strokeWidth="1.6" />
              <path d="M0 0C-4-7-17-18-17-30A17 17 0 1 1 17-30C17-20 7-9 0 0Z" fill="var(--accent)" />
              <text y="-24" fontSize="17" textAnchor="middle" fill="currentColor" fontWeight="700" stroke="none">{i ? 'B' : 'A'}</text>
            </g>
          ))}
          <g className="data" fill="currentColor" stroke="none">
            <text transform="translate(44 154) rotate(-8)" style={{fontSize: 21}}>212 m</text>
            <text transform="translate(194 157) rotate(4)" style={{fontSize: 21}}>259 m</text>
          </g>
          <path d="M46 161l58-9m88 12 62 3" stroke="var(--feature)" strokeWidth="3.5" />
        </svg>
        <span className="study-caption">{t.note}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 19 19 5M5 5h14v14" />
          </svg>
        </span>
      </span>
    </button>
  )
}

function Contents() {
  const t = useCopy()
  const [active, setActive] = useState<SectionId | null>(null)
  useEffect(() => {
    const update = () => {
      const current = sections.filter(id => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= window.innerHeight * 0.35)
      setActive(current[current.length - 1] ?? null)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return (
    <nav className="study-index" aria-label={t.index} data-no-reveal>
      <p className="stamp mb-3 text-stamp">{t.index}</p>
      <div>
        {sections.map(id => (
          <button key={id} type="button" onClick={() => jump(id)} aria-current={active === id ? 'location' : undefined}>
            {id === 'certificates' || id === 'next' || id === 'now' ? t[id] : t.goals[id].label}
          </button>
        ))}
      </div>
    </nav>
  )
}

function Goal({ id, children }: { id: GoalId; children: ReactNode }) {
  const t = useCopy()
  const g = t.goals[id]
  const number = sections.indexOf(id) + 1
  return (
    <section className="study-entry" id={id} tabIndex={-1} aria-labelledby={id + '-title'}>
      <div className="stamp mb-4 flex flex-wrap items-center gap-3">
        <span className="data">{t.proof} E{number}</span>
        <span className="text-stamp">{'module' in g ? g.module : g.label} · {id === 'ai' ? t.partial : t.completed}</span>
      </div>
      <Headline id={id + '-title'} className="heading-sm" text={g.title} />
      <p className="study-aim"><strong>{t.plan}</strong> {g.aim}</p>
      <p>{g.work}</p>
      {children}
      <p>{g.lesson}</p>
    </section>
  )
}

function AccessEvidence() {
  const g = useCopy().goals.access
  return (
    <>
      <figure className="study-shots">
        <div className="grid grid-cols-3 gap-[4%]">
          {[home, stores, assistant].map((src, i) => (
            <Proof key={src} src={src} title={'weat · ' + g.screens[i]} className="w-full" />
          ))}
        </div>
        <figcaption>{g.gallery}</figcaption>
      </figure>
      <table className="study-table">
        <caption className="step">{g.caption}</caption>
        <tbody>
          {g.results.map(([request, code, result]) => (
            <tr key={request}>
              <th scope="row">{request}</th>
              <td className="data">{code}</td>
              <td>{result}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

function Handover() {
  const g = useCopy().goals.ai
  const [answer, setAnswer] = useState(0)
  return (
    <figure className="study-check" data-no-reveal>
      <figcaption className="stamp mb-4 text-stamp">{g.caption}</figcaption>
      <p className="step">{g.question}</p>
      <p className="mt-2 text-base text-ink-2">{g.compare}</p>
      <div role="group" aria-label={g.question} className="my-5 flex flex-wrap gap-3">
        {g.choices.map((choice, i) => (
          <button key={i} className={`pill pill-sm ${answer === i ? 'pill-primary' : 'pill-secondary'}`} type="button" aria-pressed={answer === i} onClick={() => setAnswer(i)}>{choice}</button>
        ))}
      </div>
      <output className="block border-t border-frame pt-4 font-medium" aria-live="polite">{g.outcomes[answer]}</output>
    </figure>
  )
}

function Certificates() {
  const lang = useLang()
  const t = learningCopy[lang]
  const dates = new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' })
  return (
    <section className="study-entry" id="certificates" tabIndex={-1} aria-labelledby="certificates-title">
      <Headline id="certificates-title" className="heading-sm" text={t.certificateTitle} />
      <p>{t.certificateIntro}</p>
      <div className="study-certificates mt-7 grid gap-x-6 gap-y-9 sm:grid-cols-2">
        {certificates.map(({ id, goal, title, issuer, image, date }) => (
          <div key={id} className="min-w-0">
            <Proof src={image} title={id + ' · ' + title} />
            <div className="data mt-4 flex flex-wrap justify-between gap-2 text-ink-2">
              <span>{id}</span>
              <time dateTime={date}>{date.length === 4 ? date : dates.format(new Date(date))}</time>
            </div>
            <h3 className="step mt-2">{title}</h3>
            <p className="mt-1 text-sm text-ink-2">{issuer}</p>
            <p className="mt-3 text-base">{t.courseNotes[id]}</p>
            <button className="ghost-link mt-2 text-sm" type="button" onClick={() => jump(goal)}>
              E{sections.indexOf(goal) + 1} · {t.goals[goal].label}
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Learning() {
  const t = useCopy()
  const { ethics, tools, ai } = t.goals
  return (
    <article className="container-x study">
      <header className="study-intro">
        <div>
          <Headline as="h1" className="display" text={t.title} muted={t.subject} reveal />
          <p className="data mt-6">UTS 43030 · {t.assessment} · 2026</p>
          <p className="body-lg mt-7 max-w-[32em]">{t.intro}</p>
          <p className="mt-4 max-w-[35em] text-ink-2">{t.context}</p>
          <div className="study-actions mt-8 flex flex-wrap items-center gap-3">
            <button type="button" className="pill pill-primary" onClick={() => jump('ethics')}>{t.explore}</button>
            <CopyLink />
          </div>
        </div>
        <Notebook />
      </header>

      <div className="study-body">
        <Contents />
        <div className="min-w-0">
          <Goal id="ethics">
            <figure className="study-letter">
              <blockquote>“{ethics.quote}”</blockquote>
              <figcaption>{ethics.source}</figcaption>
            </figure>
          </Goal>

          <Goal id="access"><AccessEvidence /></Goal>

          <Goal id="tools">
            <p>{tools.fix}</p>
            <figure className="study-measure">
              <figcaption className="step">{tools.caption}</figcaption>
              {[212, 259].map((distance, i) => (
                <div key={i} className="study-distance">
                  <span>{tools.shoppers[i]}</span>
                  <span aria-hidden className="study-track"><span style={{ width: distance / 259 * 100 + '%' }} /></span>
                  <span className="data">{distance} m</span>
                </div>
              ))}
              <p>{tools.source}</p>
            </figure>
          </Goal>

          <Goal id="ai">
            <p>{ai.fix}</p>
            <Handover />
          </Goal>
          <p className="mt-6 text-sm text-ink-2">{t.checked}</p>

          <Certificates />

          <section className="study-entry" id="now" tabIndex={-1}>
            <Headline className="heading-sm" text={t.nowTitle} />
            <p>{t.research}</p>
            <p>{t.focus}</p>
          </section>

          <section className="study-entry" id="next" tabIndex={-1}>
            <Headline className="heading-sm" text={t.nextTitle} />
            <p>{t.direction}</p>
            <dl className="mt-6">
              {t.milestones.map(([date, plan]) => (
                <div className="grid gap-3 border-t border-frame py-5 md:grid-cols-[10rem_1fr]" key={date}>
                  <dt className="data pt-1 font-medium">{date}</dt>
                  <dd>{plan}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap items-start justify-between gap-5">
              <small className="max-w-[32em] text-ink-2">{t.credit}</small>
              <button type="button" className="pill pill-sm pill-secondary" onClick={() => jump(null)}>{t.top}</button>
            </div>
          </section>
        </div>
      </div>
    </article>
  )
}
