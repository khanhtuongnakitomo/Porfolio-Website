import { useEffect, useState } from 'react'
import { Link, type Path } from '../router'
import { PROFILE } from '../data'
import { ThemeKnob } from './ThemeKnob'
import { SoundKnob } from './SoundKnob'

/** About is the landing page; then the work, the story, and the person outside work. */
const NAV: { label: string; to: Path }[] = [
  { label: 'About', to: '/' },
  { label: 'Work', to: '/projects' },
  { label: 'Journey', to: '/journey' },
  { label: 'Life', to: '/life' },
]

/** "Contact me" stays on the current page and scrolls to its contact section. */
export function ContactButton({ path, className = 'pill pill-sm pill-primary', onClick }: { path: Path; className?: string; onClick?: () => void }) {
  return (
    <Link to={path} section="contact" className={className} onClick={onClick}>
      Contact me
    </Link>
  )
}

/* ---------- Nav: the keycap plate floats and follows the scroll; name and contact stay in the header ---------- */

export function Nav({ path }: { path: Path }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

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
        Skip to content
      </a>
      <header className="container-x relative z-40 mt-5">
        <nav aria-label="Main" className="site-nav flex items-center justify-between gap-4 py-2">
          <Link to="/" className="wordmark shrink-0" aria-label={`${PROFILE.name}, home`}>
            {PROFILE.name}
          </Link>

          <ul className="nav-keys nav-float hidden items-center gap-7 md:flex" data-scrolled={scrolled || undefined}>
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} aria-current={path === n.to ? 'page' : undefined} className="ghost-link">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <SoundKnob />
            <ThemeKnob />
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="menu-sheet"
              className="pill pill-sm pill-ghost md:hidden"
            >
              Menu
            </button>
            <ContactButton path={path} />
          </div>
        </nav>
      </header>

      {open && (
        <div id="menu-sheet" role="dialog" aria-modal="true" aria-label="Menu" className="page-fade fixed inset-0 z-50 flex flex-col bg-canvas md:hidden">
          <div className="container-x flex items-center justify-between pt-7">
            <span className="wordmark">{PROFILE.name}</span>
            <button type="button" onClick={() => setOpen(false)} className="pill pill-sm pill-ghost" autoFocus>
              Close
            </button>
          </div>
          <ul className="container-x mt-12 flex flex-col gap-3">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} aria-current={path === n.to ? 'page' : undefined} onClick={() => setOpen(false)} className="heading block">
                  {n.label}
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
  const links = [...PROFILE.socials, { label: 'Email', href: `mailto:${PROFILE.email}` }]
  return (
    <footer className="site-footer container-x mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 pb-8">
      <p className="text-[14px] text-stamp">
        © {new Date().getFullYear()} {PROFILE.name}. Built by hand in {PROFILE.city}.
      </p>
      <ul className="flex flex-wrap gap-6 text-[15px]">
        {links.map((l) => (
          <li key={l.label}>
            <a href={l.href} className="ghost-link">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  )
}
