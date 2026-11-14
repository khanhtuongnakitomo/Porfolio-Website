import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import './studio.css'
import { applyStyle, readStyle } from './style'

/**
 * Palette preview: add ?palette=blueprint (or night, signal, paper, mono, forest,
 * magenta, cobalt, terracotta, midnight, arcade) to the URL. Without it the site
 * uses V1 Volt Lab, or V5 Night when the OS is in dark mode. See Design.md §15.
 */
const palette = new URLSearchParams(window.location.search).get('palette')
if (palette && /^[a-z]+$/.test(palette)) document.documentElement.dataset.palette = palette

// Apply the site style before the first render so there is no flash of the other style.
applyStyle(readStyle())

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
