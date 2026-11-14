import { useEffect, useState } from 'react'
import { Link, type Path } from '../router'
import { PROFILE } from '../data'


const NAV: { label: string; to: Path }[] = [
  { label: 'Work', to: '/work' },
  { label: 'About', to: '/about' },
  { label: 'Skills', to: '/skills' },
  { label: 'Credentials', to: '/credentials' },
]

/* ---------- Floating pill nav (§8.1) ---------- */

export function Nav({ path }: { path: Path }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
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
      <header className="container-x sticky top-4 z-40 mt-5">
        <nav
          aria-label="Main"
          data-scrolled={scrolled || undefined}
          className="site-nav flex items-center justify-between gap-4 py-2 pr-2 pl-[22px]"
        >
          <Link to="/" className="wordmark shrink-0" aria-label={`${PROFILE.name}, home`}>
            {PROFILE.name}
          </Link>

          <ul className="nav-keys hidden items-center gap-7 md:flex">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} aria-current={path === n.to ? 'page' : undefined} className="ghost-link text-[15px]">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="menu-sheet"
              className="pill pill-sm pill-ghost md:hidden"
            >
              Menu
            </button>
            <Link to="/" section="contact" className="pill pill-sm pill-primary">
              Get in touch
            </Link>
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
            {[{ label: 'Home', to: '/' as Path }, ...NAV].map((n) => (
              <li key={n.to}>
                <Link to={n.to} aria-current={path === n.to ? 'page' : undefined} onClick={() => setOpen(false)} className="heading block">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="container-x mt-auto pb-8">
            <Link to="/" section="contact" onClick={() => setOpen(false)} className="pill pill-primary w-full">
              Get in touch
            </Link>
          </div>
        </div>
      )}
    </>
  )
}

/* ---------- Footer (§8.16) ---------- */

export function Footer() {
  const links = [
    ...PROFILE.socials.filter((s) => s.label !== 'Read.cv'),
    { label: 'Email', href: `mailto:${PROFILE.email}` },
  ]
  return (
    <footer className="site-footer container-x mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 pb-8">
      <p className="stamp text-stamp">
        © {new Date().getFullYear()} {PROFILE.name} · REV 2.0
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
