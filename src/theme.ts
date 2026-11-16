import { useSyncExternalStore } from 'react'

/**
 * Light / dark theme. The first visit follows the OS setting; after the visitor presses the
 * light-bulb knob, their choice is remembered (localStorage) and wins over the OS.
 */
export type Theme = 'light' | 'dark'
const KEY = 'theme'

function stored(): Theme | null {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null
  }
}

let current: Theme = stored() ?? (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
const listeners = new Set<() => void>()

function apply() {
  document.documentElement.dataset.theme = current
}

/** Call before the first render so the page never flashes the other theme. */
export function initTheme() {
  apply()
  // Until the visitor picks one, keep following the OS if it changes.
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (stored()) return
    current = e.matches ? 'dark' : 'light'
    apply()
    listeners.forEach((l) => l())
  })
}

export function toggleTheme() {
  current = current === 'dark' ? 'light' : 'dark'
  try {
    localStorage.setItem(KEY, current)
  } catch {
    /* private mode: the choice lasts for this page view */
  }
  apply()
  listeners.forEach((l) => l())
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (cb) => (listeners.add(cb), () => listeners.delete(cb)),
    () => current,
  )
}
