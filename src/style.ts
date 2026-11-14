import { useSyncExternalStore } from 'react'

/**
 * Site style (Design.md v1.2):
 * - "studio":    the official look: Concrete Editorial with the §18 Studio layer
 *                (skeuomorphic objects on top of the same type and grid). Default.
 * - "editorial": flat Concrete Editorial (§1–§17), kept for reference via ?style=editorial.
 */
export type SiteStyle = 'studio' | 'editorial'

const ALIASES: Record<string, SiteStyle> = { studio: 'studio', skeuo: 'studio', editorial: 'editorial', flat: 'editorial' }

export function readStyle(): SiteStyle {
  const fromUrl = new URLSearchParams(window.location.search).get('style')
  return (fromUrl && ALIASES[fromUrl]) || 'studio'
}

let current: SiteStyle = 'studio'
const listeners = new Set<() => void>()

export function applyStyle(style: SiteStyle) {
  current = style
  if (style === 'editorial') delete document.documentElement.dataset.style
  else document.documentElement.dataset.style = style
  listeners.forEach((l) => l())
}

/** The active style; components that render different objects in Studio subscribe to this. */
export function useSiteStyle(): SiteStyle {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => current,
  )
}
