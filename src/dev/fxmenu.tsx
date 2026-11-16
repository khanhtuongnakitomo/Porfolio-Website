/**
 * Effects menu (development only): test every animation and sound without hunting for the trigger.
 * Opens from the "FX" button at the bottom left. Mounted outside #root, so it never appears in
 * screenshots, checks or the FigCraft map.
 */
import { useEffect, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { playClick, setSoundEnabled, soundEnabled, VARIANTS } from '../fx/sound'
import { burst, setSparksEnabled, sparksEnabled } from '../fx/sparks'
import { REPLAY_CONTENT, replayIn, revealEnabled, setRevealEnabled, watchSections } from '../fx/reveal'
import { setSmoothEnabled, smoothEnabled, smoothScrollTo } from '../fx/smooth'
import { showHello } from '../fx/Hello'
import { toggleTheme } from '../theme'
import { DOCK_POSITIONS, dockPos, setDockPos, subscribeDockPos, TOGGLE_FX_MENU } from '../fx/dockpos'
import { PIN_MODES, reviewPins, setReviewPins, subscribeReviewPins } from './review'

const font = '600 13px/1.35 system-ui, -apple-system, Segoe UI, sans-serif'
const btn = (on?: boolean): CSSProperties => ({
  background: on === false ? '#3a2222' : on ? '#2f9e44' : '#2b2b2b',
  color: '#f4f4f4',
  border: 0,
  borderRadius: 8,
  padding: '7px 10px',
  font,
  cursor: 'pointer',
})

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ padding: '10px 0', borderBottom: '1px solid #2b2b2b' }}>
      <div style={{ opacity: 0.6, marginBottom: 6 }}>{title}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{children}</div>
    </div>
  )
}

/** The section most in view: the one under the middle of the window. */
function currentSection() {
  const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2)
  return el?.closest('#root section, #root footer, #root header') ?? document.querySelector('#root main')
}

function FxMenu() {
  const [open, setOpen] = useState(false)
  const pos = useSyncExternalStore(subscribeDockPos, dockPos)
  const pins = useSyncExternalStore(subscribeReviewPins, reviewPins)
  // The gear key on the Work dock opens and closes this menu.
  useEffect(() => {
    const toggle = () => setOpen((o) => !o)
    window.addEventListener(TOGGLE_FX_MENU, toggle)
    return () => window.removeEventListener(TOGGLE_FX_MENU, toggle)
  }, [])
  const [, redraw] = useState(0)
  const flip = (fn: () => void) => () => (fn(), redraw((n) => n + 1))

  return (
    <div data-dev-ui="" style={{ font }}>
      {open && (
        <div
          style={{
            position: 'fixed',
            left: 16,
            bottom: 66,
            width: 330,
            maxHeight: '75vh',
            overflow: 'auto',
            padding: '4px 14px 12px',
            background: '#111',
            color: '#f4f4f4',
            borderRadius: 12,
            boxShadow: '0 12px 40px rgba(0,0,0,.35)',
            zIndex: 2147483004,
          }}
        >
          <Row title="First-visit greeting">
            <button style={btn()} onClick={showHello}>Replay hello</button>
            <button style={btn()} onClick={() => (localStorage.removeItem('hello-seen'), location.reload())}>
              Reset first visit and reload
            </button>
          </Row>
          <Row title="Click sounds">
            {VARIANTS.map((_, i) => (
              <button key={i} style={btn()} onClick={() => playClick(i)}>
                Variant {i + 1}
              </button>
            ))}
            <button style={btn()} onClick={() => playClick()}>Random</button>
            <button style={btn(soundEnabled())} onClick={flip(() => setSoundEnabled(!soundEnabled()))}>
              {soundEnabled() ? 'On' : 'Off'}
            </button>
          </Row>
          <Row title="Click sparks (on clicks outside buttons and links)">
            <button style={btn()} onClick={() => burst(innerWidth / 2, innerHeight / 2)}>Burst in the middle</button>
            <button
              style={btn()}
              onClick={() => {
                for (let i = 0; i < 5; i++) setTimeout(() => burst(innerWidth * (0.2 + Math.random() * 0.6), innerHeight * (0.25 + Math.random() * 0.5)), i * 120)
              }}
            >
              Five bursts
            </button>
            <button style={btn(sparksEnabled())} onClick={flip(() => setSparksEnabled(!sparksEnabled()))}>
              {sparksEnabled() ? 'On' : 'Off'}
            </button>
          </Row>
          <Row title="Content animation (line reveal as content scrolls in)">
            <button
              style={btn()}
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'instant' })
                window.dispatchEvent(new Event(REPLAY_CONTENT))
              }}
            >
              Reset content animation
            </button>
            <button style={btn()} onClick={() => currentSection() && replayIn(currentSection()!)}>Replay this section</button>
            <button style={btn()} onClick={() => watchSections(true)}>Re-arm everything, even on screen</button>
            <button style={btn(revealEnabled())} onClick={flip(() => setRevealEnabled(!revealEnabled()))}>
              {revealEnabled() ? 'On' : 'Off'}
            </button>
          </Row>
          <Row title="Smooth scrolling">
            <button style={btn()} onClick={() => smoothScrollTo(document.querySelector('#contact')) || document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' })}>
              Glide to contact
            </button>
            <button style={btn()} onClick={() => smoothScrollTo(null) || window.scrollTo({ top: 0, behavior: 'smooth' })}>To top</button>
            <button style={btn(smoothEnabled())} onClick={flip(() => setSmoothEnabled(!smoothEnabled()))}>
              {smoothEnabled() ? 'On' : 'Off'}
            </button>
          </Row>
          <Row title={`Work dock position (now: ${pos})`}>
            {DOCK_POSITIONS.map((p) => (
              <button key={p} style={btn(p === pos ? true : undefined)} onClick={() => setDockPos(p)}>
                {p[0].toUpperCase() + p.slice(1)}
              </button>
            ))}
            <button style={btn()} onClick={() => (location.hash = '/projects')}>
              Open Work
            </button>
          </Row>
          <Row title="Review comment pins on the page">
            {PIN_MODES.map((p) => (
              <button key={p} style={btn(p === pins ? true : undefined)} onClick={() => setReviewPins(p)}>
                {p === 'all' ? 'Show all' : p === 'open' ? 'Open only' : 'Hide all'}
              </button>
            ))}
          </Row>
          <Row title="Theme">
            <button style={btn()} onClick={toggleTheme}>Switch light / dark</button>
          </Row>
          <div style={{ paddingTop: 10, opacity: 0.6, fontWeight: 400 }}>Toggles last until you reload the page.</div>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        style={{ ...btn(), position: 'fixed', left: 16, bottom: 16, zIndex: 2147483004, padding: '10px 14px', boxShadow: '0 6px 20px rgba(0,0,0,.3)', background: '#111' }}
      >
        {open ? 'Close FX' : 'FX'}
      </button>
    </div>
  )
}

export function mountFxMenu() {
  const host = document.createElement('div')
  host.setAttribute('data-dev-ui', '')
  document.body.appendChild(host)
  createRoot(host).render(<FxMenu />)
}
