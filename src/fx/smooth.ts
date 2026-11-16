/**
 * Smooth (inertial) scrolling with Lenis. Off under prefers-reduced-motion, where the browser's own
 * scrolling is used. The router scrolls through `smoothScrollTo` so in-page jumps glide too.
 */
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

let lenis: Lenis | null = null

export function initSmoothScroll() {
  if (lenis || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  // lerp 0.16: still smooth, but the page follows the wheel closely instead of floating behind it.
  lenis = new Lenis({ autoRaf: true, lerp: 0.16, wheelMultiplier: 1 })
}

export function setSmoothEnabled(on: boolean) {
  if (on) initSmoothScroll()
  else {
    lenis?.destroy()
    lenis = null
  }
}
export const smoothEnabled = () => !!lenis

/** Scroll to an element (with an offset) or to the top. Falls back to native scrolling. */
export function smoothScrollTo(target: Element | null, instant = false, offset = -24) {
  if (lenis) {
    lenis.scrollTo(target ?? 0, { offset: target ? offset : 0, immediate: instant })
    return true
  }
  return false
}
