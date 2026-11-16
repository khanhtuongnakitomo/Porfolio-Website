/**
 * Where the Work page dock sits: along the bottom (default), the top, or standing up on the left or right.
 * Set from the dev FX menu to try the positions; the choice is remembered in this browser.
 */
export type DockPos = 'bottom' | 'top' | 'left' | 'right'
export const DOCK_POSITIONS: DockPos[] = ['bottom', 'top', 'left', 'right']
/** Window event the dock's dev key sends to open or close the FX menu. */
export const TOGGLE_FX_MENU = 'fx:menu-toggle'

const KEY = 'dock-pos'
let pos: DockPos = (() => {
  try {
    const v = localStorage.getItem(KEY) as DockPos | null
    return v && DOCK_POSITIONS.includes(v) ? v : 'bottom'
  } catch {
    return 'bottom'
  }
})()
const listeners = new Set<() => void>()

export const dockPos = () => pos
export function setDockPos(next: DockPos) {
  pos = next
  try {
    localStorage.setItem(KEY, next)
  } catch {
    /* private mode: lasts for this page view */
  }
  listeners.forEach((l) => l())
}
export const subscribeDockPos = (cb: () => void) => (listeners.add(cb), () => void listeners.delete(cb))
