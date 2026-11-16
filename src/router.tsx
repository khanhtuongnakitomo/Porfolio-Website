import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react'
import { smoothScrollTo } from './fx/smooth'

/** Tiny hash router: #/work, #/about, ... Works on any static host without rewrites. */
/** '/' is About: the landing page is the introduction. */
export const PATHS = ['/', '/projects', '/journey', '/life'] as const
export type Path = (typeof PATHS)[number]

/** Old routes from earlier versions keep working. */
const REDIRECTS: Record<string, Path> = {
  '/about': '/',
  '/skills': '/',
  '/work': '/projects',
  '/achievements': '/projects',
  '/awards': '/projects',
  '/certificates': '/projects',
  '/experience': '/journey',
  '/credentials': '/projects',
}

export function readPath(): Path {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  const p = REDIRECTS[raw] ?? raw
  return (PATHS as readonly string[]).includes(p) ? (p as Path) : '/'
}

let pendingSection: string | null = null
export function takePendingSection() {
  const s = pendingSection
  pendingSection = null
  return s
}

export function scrollToSection(id: string | null, behavior: ScrollBehavior = 'smooth') {
  const el = id ? document.getElementById(id) : null
  // Lenis smooth scrolling when it is on; native scrolling otherwise.
  if (smoothScrollTo(el, behavior === 'instant')) return
  if (!id) {
    window.scrollTo({ top: 0, behavior })
    return
  }
  el?.scrollIntoView({ behavior })
}

export function go(path: Path, section?: string) {
  if (readPath() === path) {
    scrollToSection(section ?? null)
    return
  }
  pendingSection = section ?? null
  window.location.hash = path
}

export function Link({
  to,
  section,
  children,
  onClick,
  ...rest
}: { to: Path; section?: string; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  return (
    <a
      href={`#${to}`}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        go(to, section)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
