/**
 * Content entrance: a line-mask reveal. As content scrolls into view, each block rises a short way out of
 * an invisible line under it (text) or wipes in from the top (images), staggered 60ms apart in reading order.
 * Only transforms, opacity and clip-path change, so text never reflows and React's DOM is never rewritten.
 *
 * When it plays:
 * - Every visit, on every page: each block reveals once, the first time it scrolls into view.
 * - Content already on screen when a page opens is left alone: the page crossfade and headline reveal
 *   (.page-fade, .reveal-line) cover it, and hiding it for a frame would flicker.
 * - Scrolling back up does not replay anything. Opening the page again (navigation, the greeting finishing,
 *   or the dev menu's "Reset content animation") remounts it, so the reveal plays fresh.
 *
 * Off under prefers-reduced-motion. Mark an element with data-no-reveal to keep it (and its contents) out.
 */
/** Window event: remount the page content so every entrance (crossfade, headline reveal, content) replays. */
export const REPLAY_CONTENT = 'fx:replay-content'

const MEDIA = 'img, picture, video, figure, canvas'
const BLOCKS = `h1, h2, h3, h4, h5, h6, p, li, dt, dd, blockquote, pre, table, ${MEDIA}, [data-reveal]`
const SKIP = '[data-no-reveal], [data-dev-ui], [aria-hidden="true"], .sr-only, .reveal-line'
/** Delay between neighbours in one batch, and the most any block waits. */
const STAGGER_MS = 60
const MAX_DELAY_MS = 480
/** Matches the transition length in index.css (.fx-reveal). */
const DURATION_MS = 750

let enabled = true
export function setRevealEnabled(on: boolean) {
  enabled = on
}
export const revealEnabled = () => enabled
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** The outermost revealable blocks inside `root` (a list item's paragraph moves with its list item). */
function blocks(root: Element) {
  const all = [...root.querySelectorAll(BLOCKS)].filter((el) => !el.closest(SKIP))
  const set = new Set(all)
  return all.filter((el) => {
    for (let p = el.parentElement; p && p !== root; p = p.parentElement) if (set.has(p)) return false
    return true
  }) as HTMLElement[]
}

function hide(el: HTMLElement) {
  el.classList.add('fx-reveal', MEDIA.split(', ').some((m) => el.matches(m)) ? 'fx-reveal--media' : 'fx-reveal--text')
}

/** Reveal a batch in order, then drop the classes so the clip never cuts focus rings or shadows later. */
function show(batch: HTMLElement[]) {
  batch.forEach((el, i) => {
    const delay = Math.min(i * STAGGER_MS, MAX_DELAY_MS)
    el.style.setProperty('--fx-delay', `${delay}ms`)
    el.classList.add('fx-in')
    setTimeout(() => {
      el.classList.remove('fx-reveal', 'fx-reveal--text', 'fx-reveal--media', 'fx-in')
      el.style.removeProperty('--fx-delay')
    }, delay + DURATION_MS + 50)
  })
}

let observer: IntersectionObserver | null = null

/** Arm the reveal for the current page; App calls it after every page (re)mount. */
export function watchSections(all = false) {
  observer?.disconnect()
  if (reduced() || !enabled) return
  const main = document.querySelector('#root main')
  if (!main) return
  // A hidden image is clipped to zero height, and Chrome then reports it as never intersecting.
  // So images and videos are watched through their parent, which keeps its full size.
  const watched = new Map<Element, HTMLElement[]>()
  observer = new IntersectionObserver(
    (entries) => {
      const batch = entries.filter((e) => e.isIntersecting).flatMap((e) => watched.get(e.target) ?? [])
      entries.filter((e) => e.isIntersecting).forEach((e) => observer!.unobserve(e.target))
      if (!batch.length) return
      // Reading order: top to bottom, then left to right.
      batch.sort((a, b) => {
        const ra = a.getBoundingClientRect()
        const rb = b.getBoundingClientRect()
        return Math.abs(ra.top - rb.top) > 8 ? ra.top - rb.top : ra.left - rb.left
      })
      show(batch)
    },
    { threshold: 0, rootMargin: '0px 0px -8% 0px' },
  )
  // Only hide what is still out of sight (unless the dev menu asks for everything).
  // Measure every block first, then hide: mixing the two forces a fresh layout per block.
  const fold = innerHeight * 0.92
  const below = blocks(main).filter((el) => all || el.getBoundingClientRect().top >= fold)
  for (const el of below) {
    hide(el)
    const target = el.classList.contains('fx-reveal--media') && el.parentElement ? el.parentElement : el
    watched.set(target, [...(watched.get(target) ?? []), el])
    observer.observe(target)
  }
}

/** Dev menu: play the reveal again on one section, in place. */
export function replayIn(root: Element) {
  if (reduced()) return
  const list = blocks(root)
  list.forEach(hide)
  // Two frames: let the hidden state paint before revealing.
  requestAnimationFrame(() => requestAnimationFrame(() => show(list)))
}
