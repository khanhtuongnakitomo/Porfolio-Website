/**
 * Smooth (inertial) scrolling with Lenis. Touch devices and reduced motion use native scrolling.
 * The router scrolls through `smoothScrollTo` so desktop in-page jumps glide too.
 */
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

let lenis: Lenis | null = null
let enabled = true
const finePointer = window.matchMedia('(pointer: fine)')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function syncSmoothScroll() {
  if (!enabled || !finePointer.matches || reducedMotion.matches) {
    lenis?.destroy()
    lenis = null
    return
  }
  if (lenis) return
  // lerp 0.16: still smooth, but the page follows the wheel closely instead of floating behind it.
  lenis = new Lenis({ autoRaf: true, lerp: 0.16, wheelMultiplier: 1 })
}

export function initSmoothScroll() {
  finePointer.addEventListener('change', syncSmoothScroll)
  reducedMotion.addEventListener('change', syncSmoothScroll)
  syncSmoothScroll()
}

export function setSmoothEnabled(on: boolean) {
  enabled = on
  initSmoothScroll()
}
// The FX preference is independent of whether the current input and motion settings permit Lenis.
export const smoothEnabled = () => enabled

/** Scroll to an element (with an offset) or to the top. Falls back to native scrolling. */
export function smoothScrollTo(target: Element | null, instant = false, offset = -24) {
  if (lenis) {
    lenis.scrollTo(target ?? 0, { offset: target ? offset : 0, immediate: instant })
    return true
  }
  return false
}
