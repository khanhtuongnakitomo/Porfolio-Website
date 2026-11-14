import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react'

/** Tiny hash router: #/work, #/about, ... Works on any static host without rewrites. */
export const PATHS = ['/', '/work', '/about', '/skills', '/credentials'] as const
export type Path = (typeof PATHS)[number]

/** Old routes from the previous design keep working. */
const REDIRECTS: Record<string, Path> = { '/projects': '/work', '/experience': '/about' }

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
  if (!id) {
    window.scrollTo({ top: 0, behavior })
    return
  }
  document.getElementById(id)?.scrollIntoView({ behavior })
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
