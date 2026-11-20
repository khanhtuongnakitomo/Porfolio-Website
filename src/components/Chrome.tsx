import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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

function PreferenceKeys() {
  return (
    <>
      <LangKnob />
      <SoundKnob />
      <ThemeKnob />
    </>
  )
}

export function Nav({ path }: { path: Path }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const sheetRef = useRef<HTMLDialogElement>(null)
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

  // Use a native modal so focus stays in the sheet and returns on close.
  useEffect(() => setOpen(false), [path])
  useLayoutEffect(() => {
    const sheet = sheetRef.current
    if (!open || !sheet) return
    const desktop = window.matchMedia('(min-width: 72rem)')
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false)
    }
    if (desktop.matches) return closeOnDesktop()

    const { overflow } = document.body.style
    sheet.scrollTop = 0
    sheet.showModal()
    document.body.style.overflow = 'hidden'
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      desktop.removeEventListener('change', closeOnDesktop)
      document.body.style.overflow = overflow
      sheet.close()
    }
  }, [open])

  return (
    <>
      <a href="#main" className="sr-only-focusable pill pill-secondary fixed top-4 left-4 z-50">
        {t.nav.skip}
      </a>
      <header className="site-nav-wrap container-x relative z-40">
        <nav aria-label={t.nav.main} className="site-nav flex items-center justify-between gap-4 py-2">
          <Link to="/" className="wordmark min-[72rem]:shrink-0" aria-label={fill(t.nav.home, { name: PROFILE.name })}>
            <BrandKey />
            {PROFILE.name}
          </Link>

          <ul className="nav-caps nav-float hidden items-center min-[72rem]:flex" data-scrolled={scrolled || undefined} data-typing={typing}>
            {NAV.map((n, i) => (
              <li key={n.to}>
                <Link to={n.to} aria-current={path === n.to ? 'page' : undefined} className="kw-link">
                  <KeyWord text={labels[i]} start={starts[i]} on={path === n.to} />
                </Link>
              </li>
            ))}
          </ul>

          <div className="nav-caps-side hidden items-center gap-3 min-[72rem]:flex" data-typing={typing}>
            <PreferenceKeys />
            <ContactButton path={path} />
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="menu-sheet"
            aria-haspopup="dialog"
            className="pill pill-sm pill-ghost shrink-0 min-[72rem]:hidden"
          >
            {t.nav.menu}
          </button>
        </nav>
      </header>

      <dialog
        ref={sheetRef}
        id="menu-sheet"
        aria-label={t.nav.menu}
        className="page-fade fixed inset-0 bg-canvas min-[72rem]:hidden"
        data-lenis-prevent
        onCancel={(event) => {
          event.preventDefault()
          setOpen(false)
        }}
      >
        {open && (
          <div className="menu-sheet__content flex flex-col">
            <div className="menu-sheet__header container-x flex items-center justify-between gap-4">
              <span className="wordmark">
                <BrandKey />
                {PROFILE.name}
              </span>
              <button type="button" onClick={() => setOpen(false)} className="pill pill-sm pill-ghost shrink-0" autoFocus>
                {t.nav.close}
              </button>
            </div>
            <ul className="menu-sheet__destinations container-x min-[48rem]:mt-8 min-[48rem]:flex min-[48rem]:flex-col min-[48rem]:gap-3">
              {NAV.map((n, i) => (
                <li key={n.to}>
                  <Link to={n.to} aria-current={path === n.to ? 'page' : undefined} onClick={() => setOpen(false)} className="menu-sheet__key heading min-[48rem]:flex min-[48rem]:min-h-11 min-[48rem]:items-center">
                    <span>{labels[i]}</span>
                    <span className="menu-sheet__hint min-[48rem]:hidden">{t.nav.hints[n.key]}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="menu-sheet__actions container-x flex flex-col min-[48rem]:mt-auto min-[48rem]:gap-5 min-[48rem]:pt-8">
              <div className="menu-sheet__preferences">
                <p id="menu-preferences" className="menu-sheet__caption min-[48rem]:hidden">{t.nav.preferences}</p>
                <div className="menu-sheet__knobs flex flex-wrap items-center gap-3" role="group" aria-labelledby="menu-preferences">
                  <PreferenceKeys />
                </div>
              </div>
              <ContactButton path={path} className="pill pill-primary w-full" onClick={() => setOpen(false)} />
            </div>
          </div>
        )}
      </dialog>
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
