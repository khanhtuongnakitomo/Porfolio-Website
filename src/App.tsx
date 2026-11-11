import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ToolContext, type Tool } from './tool-context'
import { BACKGROUNDS, DrawingCanvas, Dock, NotesLayer, useNotes, useWhiteboard, type Background, type InkColor } from './components/Whiteboard'
import { sound } from './sound'
import { Contact, Coordinates, Experience, Footer, Header, PageBack, PageOutro, Process, ProjectsPreview, Schematics } from './components/Sections'
import { JourneyBoard } from './components/Journey'
import { Awards, Certificates, Intro, Skills } from './components/Showcase'
import { Loader, type LoaderRun } from './components/Loader'
import { readPath, scrollToSection, takePendingSection, type Path } from './router'

const FIRST_LOAD_MS = 1900
const NAV_MS = 1150
const THEME_MS = 1400

/**
 * In Hybrid mode the site alternates by section: the personal story stays on paper,
 * the engineering work (process, projects, skills) switches to the digital workspace.
 * In Paper and Digital modes a Zone is transparent.
 */
function Zone({ theme, digital, children }: { theme: Theme; digital?: boolean; children: ReactNode }) {
  if (theme !== 'hybrid' || !digital) return <>{children}</>
  return (
    <div data-zone="digital" className="zone-digital">
      <span className="zone-label font-mono text-[10px] tracking-[0.25em] text-ink-2">// SCREEN MODE · ENGINEERING</span>
      {children}
    </div>
  )
}

function Page({ path, theme }: { path: Path; theme: Theme }) {
  switch (path) {
    case '/projects':
      return (
        <>
          <PageBack label="Projects" />
          <Zone theme={theme} digital>
            <Schematics />
          </Zone>
          <PageOutro />
        </>
      )
    case '/skills':
      return (
        <>
          <PageBack label="Skills" />
          <Zone theme={theme} digital>
            <Skills />
          </Zone>
          <PageOutro />
        </>
      )
    case '/credentials':
      return (
        <>
          <PageBack label="Credentials" />
          <Awards />
          <Certificates />
          <PageOutro />
        </>
      )
    case '/experience':
      return (
        <>
          <PageBack label="Experience" />
          <Experience />
          <PageOutro />
        </>
      )
    default:
      // Overview: about + a short preview of every section.
      return (
        <>
          <Intro />
          <JourneyBoard />
          <Zone theme={theme} digital>
            <Process />
            <ProjectsPreview />
            <Skills preview />
          </Zone>
          <Awards preview />
          <Certificates preview />
          <Experience preview />
          <Contact />
        </>
      )
  }
}

import type { Theme } from './theme'

export default function App() {
  const [theme, setTheme] = useState<Theme>('paper')
  const [tool, setTool] = useState<Tool>('select')
  const [color, setColor] = useState<InkColor>('red')
  const board = useWhiteboard(theme)
  const notes = useNotes()
  const [bg, setBg] = useState<Background>(() => (localStorage.getItem('wb-bg') as Background) || 'dots')
  const [path, setPath] = useState<Path>(readPath)
  const pathRef = useRef(path)
  const clearInk = useRef(board.clear)
  clearInk.current = board.clear

  // Loader: plays on first open, on every page change and before switching paper/blueprint.
  const [loader, setLoader] = useState<LoaderRun | null>(() => ({ id: 1, duration: FIRST_LOAD_MS, onMid: () => {} }))
  const startLoader = useCallback((duration: number, onMid: () => void) => setLoader({ id: Date.now(), duration, onMid }), [])

  useEffect(() => {
    const onHash = () => {
      const next = readPath()
      if (next === pathRef.current) {
        scrollToSection(takePendingSection())
        return
      }
      startLoader(NAV_MS, () => {
        const target = readPath()
        pathRef.current = target
        setPath(target)
        clearInk.current()
        // Wait for the new page to render before positioning it.
        window.setTimeout(() => scrollToSection(takePendingSection(), 'instant'), 30)
      })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [startLoader])

  const changeTheme = useCallback((next: Theme) => startLoader(THEME_MS, () => setTheme(next)), [startLoader])

  useEffect(() => {
    localStorage.setItem('wb-bg', bg)
  }, [bg])

  // Keep the fixed background pattern aligned with the scrolling page.
  useEffect(() => {
    let raf = 0
    const sync = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => document.documentElement.style.setProperty('--sy', String(window.scrollY)))
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    return () => {
      window.removeEventListener('scroll', sync)
      cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const addNote = useCallback(() => {
    sound.peel()
    notes.add()
    setTool('select')
  }, [notes])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return
      const k = e.key.toLowerCase()
      if (k === 'v' || k === 'escape') setTool('select')
      else if (k === 'p') setTool('draw')
      else if (k === 'b') {
        sound.flip()
        setBg((cur) => BACKGROUNDS[(BACKGROUNDS.findIndex((b) => b.id === cur) + 1) % BACKGROUNDS.length].id)
      }
      else if (k === 'n') {
        e.preventDefault()
        addNote()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [addNote])

  const ctx = useMemo(() => ({ tool, setTool, addNote }), [tool, addNote])

  return (
    <ToolContext.Provider value={ctx}>
      <div className={`pattern pattern-page pat-${bg} min-h-screen overflow-x-clip`}>
        <Header theme={theme} onSetTheme={changeTheme} path={path} />
        <main>
          <Page path={path} theme={theme} />
        </main>
        <Footer />
        <NotesLayer api={notes} />
      </div>
      <DrawingCanvas board={board} tool={tool} color={color} />
      <Coordinates />
      <Dock
        tool={tool}
        setTool={setTool}
        color={color}
        setColor={setColor}
        onAddNote={addNote}
        onClear={board.clear}
        canClear={board.strokeCount > 0}
        bg={bg}
        setBg={setBg}
      />
      {loader && <Loader key={loader.id} run={loader} theme={theme} onDone={() => setLoader(null)} />}
    </ToolContext.Provider>
  )
}
