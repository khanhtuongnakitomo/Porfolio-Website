import { useEffect, useState } from 'react'
import { Link, type Path } from '../router'
import { PROFILE } from '../data'
import { ThemeKnob } from './ThemeKnob'
import { SoundKnob } from './SoundKnob'
import { LangKnob } from './LangKnob'
import { fill, useT } from '../i18n'
import { KeyWord } from './Keycaps'
import { HELLO_DONE, helloShowing } from '../fx/Hello'
import keycap from '../assets/brand/keycap.png'

/** The "KT" keycap: the site icon, also set in the header and footer corners. Decorative, so no alt text. */
function BrandKey({ className = '' }: { className?: string }) {
  return <img src={keycap} alt="" aria-hidden width={64} height={64} className={`brand-key ${className}`} />
}

/** About is the landing page; then the work, the story, and the person outside work. */
const NAV: { key: 'about' | 'work' | 'journey' | 'life'; to: Path }[] = [
  { key: 'about', to: '/' },
  { key: 'work', to: '/projects' },
  { key: 'journey', to: '/journey' },
  { key: 'life', to: '/life' },
]

/** "Contact me" stays on the current page and scrolls to its contact section. */
export function ContactButton({ path, className = 'pill pill-sm pill-primary', onClick }: { path: Path; className?: string; onClick?: () => void }) {
  return (
    <Link to={path} section="contact" className={className} onClick={onClick}>
      {useT().contactMe}
    </Link>
  )
}

/** Where each nav word starts in the typing sequence, so the four words type as one line. */
const startsFor = (labels: string[]) => labels.reduce<number[]>((acc, _l, i) => [...acc, i === 0 ? 0 : acc[i - 1] + labels[i - 1].length + 1], [])

/** The caps stay blank until the page can be seen (after the hello greeting), then type themselves out. */
function useTypingState() {
  const [state, setState] = useState<'wait' | 'type'>(() => (helloShowing() ? 'wait' : 'type'))
  useEffect(() => {
    if (state === 'type') return
    const go = () => setState('type')
    window.addEventListener(HELLO_DONE, go)
    return () => window.removeEventListener(HELLO_DONE, go)
  }, [state])
  return state
}

/* ---------- Nav: the keycap plate floats and follows the scroll; name and contact stay in the header ---------- */

export function Nav({ path }: { path: Path }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const typing = useTypingState()
  const t = useT()
  const labels = NAV.map((n) => t.nav[n.key])
  const starts = startsFor(labels)

  // The floating key plate gets a stronger edge once it sits over content.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the mobile sheet on navigation and on Escape; lock page scroll while it is open.
  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <a href="#main" className="sr-only-focusable pill pill-secondary fixed top-4 left-4 z-50">
        {t.nav.skip}
      </a>
      <header className="container-x relative z-40 mt-5">
        <nav aria-label={t.nav.main} className="site-nav flex items-center justify-between gap-4 py-2">
          <Link to="/" className="wordmark shrink-0" aria-label={fill(t.nav.home, { name: PROFILE.name })}>
            <BrandKey />
            {PROFILE.name}
          </Link>

          <ul className="nav-caps nav-float hidden items-center md:flex" data-scrolled={scrolled || undefined} data-typing={typing}>
            {NAV.map((n, i) => (
              <li key={n.to}>
                <Link to={n.to} aria-current={path === n.to ? 'page' : undefined} className="kw-link">
                  <KeyWord text={labels[i]} start={starts[i]} on={path === n.to} />
                </Link>
              </li>
            ))}
          </ul>

          <div className="nav-caps-side flex items-center gap-3" data-typing={typing}>
            <LangKnob />
            <SoundKnob />
            <ThemeKnob />
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="menu-sheet"
              className="pill pill-sm pill-ghost md:hidden"
            >
              {t.nav.menu}
            </button>
            <ContactButton path={path} />
          </div>
        </nav>
      </header>

      {open && (
        <div id="menu-sheet" role="dialog" aria-modal="true" aria-label={t.nav.menu} className="page-fade fixed inset-0 z-50 flex flex-col bg-canvas md:hidden">
          <div className="container-x flex items-center justify-between pt-7">
            <span className="wordmark">
              <BrandKey />
              {PROFILE.name}
            </span>
            <button type="button" onClick={() => setOpen(false)} className="pill pill-sm pill-ghost" autoFocus>
              {t.nav.close}
            </button>
          </div>
          <ul className="container-x mt-12 flex flex-col gap-3">
            {NAV.map((n, i) => (
              <li key={n.to}>
                <Link to={n.to} aria-current={path === n.to ? 'page' : undefined} onClick={() => setOpen(false)} className="heading block">
                  {labels[i]}
                </Link>
              </li>
            ))}
          </ul>
          <div className="container-x mt-auto pb-8">
            <ContactButton path={path} className="pill pill-primary w-full" onClick={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  )
}

/* ---------- Footer ---------- */

export function Footer() {
  const t = useT()
  const links = [...PROFILE.socials, { label: 'Email', href: `mailto:${PROFILE.email}` }]
  return (
    <footer className="site-footer container-x mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 pb-8">
      <p className="text-[14px] text-stamp">
        © {new Date().getFullYear()} {PROFILE.name}. {fill(t.footer, { city: PROFILE.city })}
      </p>
      <ul className="flex flex-wrap gap-6 text-[15px]">
        {links.map((l) => (
          <li key={l.label}>
            <a href={l.href} className="ghost-link">
              {l.label}
            </a>
          </li>
        ))}
        <li className="flex items-center">
          <BrandKey className="brand-key--foot" />
        </li>
      </ul>
    </footer>
  )
}
