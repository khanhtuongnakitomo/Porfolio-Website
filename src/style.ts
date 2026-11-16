/**
 * The site has one look: Concrete Editorial with the Studio layer (DESIGN-Update.md §18).
 * The flat "editorial" variant was removed: keeping two looks in sync doubled the work and the bugs.
 */
export function applyStyle() {
  document.documentElement.dataset.style = 'studio'
}
