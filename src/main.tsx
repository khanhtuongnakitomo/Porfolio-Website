import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import './studio.css'
import { applyStyle } from './style'
import { initTheme } from './theme'
import { initClickSounds } from './fx/sound'
import { initSparks } from './fx/sparks'
import { initSmoothScroll } from './fx/smooth'

/**
 * Palette preview: add ?palette=blueprint (or night, signal, paper, mono, forest,
 * magenta, cobalt, terracotta, midnight, arcade) to the URL. Without it the site
 * uses V1 Volt Lab, or V5 Night when the OS is in dark mode. See Design.md §15.
 */
const palette = new URLSearchParams(window.location.search).get('palette')
if (palette && /^[a-z]+$/.test(palette)) document.documentElement.dataset.palette = palette

// Apply the site style and theme before the first render so nothing flashes.
applyStyle()
initTheme()

// Feel: click sounds on every button and link, sparks on other clicks, inertial scrolling.
initClickSounds()
initSparks()
initSmoothScroll()

// Dev server only (never in the build): review mode for comments, and the effects test menu.
if (import.meta.env.DEV) {
  import('./dev/review').then((m) => m.mountReview())
  import('./dev/fxmenu').then((m) => m.mountFxMenu())
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
