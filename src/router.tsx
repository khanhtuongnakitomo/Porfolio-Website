import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react'
import { smoothScrollTo } from './fx/smooth'

/** The learning portfolio has a shareable URL. Existing hash links still work. */
export const PATHS = ['/', '/projects', '/journey', '/life', '/43030'] as const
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

const isLearningPage = () => /^\/43030\/?$/.test(window.location.pathname)

function pageHref(path: Path) {
  if (path === '/43030') return path
  // Leave the subject URL when opening another page, including in a new tab.
  return isLearningPage() ? `/#${path}` : `#${path}`
}

export function readPath(): Path {
  const { hash } = window.location
  if (!hash.startsWith('#/')) return isLearningPage() ? '/43030' : '/'
  const raw = hash.slice(1)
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
  const href = pageHref(path)
  if (href.startsWith('#')) {
    window.location.hash = path
  } else {
    // pushState changes the pathname without a reload or a native navigation event.
    window.history.pushState(null, '', href)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }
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
      href={pageHref(to)}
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
