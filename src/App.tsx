import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Nav, Footer } from './components/Chrome'
import { ContactBlock } from './components/ui'
import { About } from './pages/About'
import { Projects } from './pages/Projects'
import { Journey } from './pages/Journey'
import { Life } from './pages/Life'
import { Learning } from './pages/Learning'
import { PATHS, readPath, scrollToSection, takePendingSection, type Path } from './router'
import { COVER_MS, HOLD_MS, LIFT_MS, PageTransition, TRANSITION_DONE, reducedMotion, type TransitionPhase } from './fx/PageTransition'

import GradualBlur from './components/reactbits/GradualBlur'
import TargetCursor from './components/reactbits/TargetCursor'

/** What the bracket cursor locks onto: everything you can press. */
const CURSOR_TARGETS = 'a[href], button, [role="button"], summary, label[for], input[type="submit"], .cursor-target'

import { PROFILE } from './data'
import { useLang, useT } from './i18n'
import { Hello, HELLO_DONE, helloShowing } from './fx/Hello'
import { REPLAY_CONTENT, watchSections } from './fx/reveal'

const PAGES: Record<Path, () => ReactNode> = {
  '/': () => <About />,
  '/projects': () => <Projects />,
  '/journey': () => <Journey />,
  '/life': () => <Life />,
  '/43030': () => <Learning />,
}

export default function App() {
  // The whole tree re-renders when the language changes; data.ts has already swapped the content.
  const lang = useLang()
  const t = useT()
  /** Names on the transition screen and in the tab title: the nav labels, so '/' reads About. */
  const navLabels: Record<Path, string> = { '/': t.nav.about, '/projects': t.nav.work, '/journey': t.nav.journey, '/life': t.nav.life, '/43030': '43030' }
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  const [path, setPath] = useState<Path>(readPath)
  const pathRef = useRef(path)

  // Between pages: cover with the transition screen, swap the page underneath, then lift it off.
  const [transition, setTransition] = useState<{ to: Path; phase: TransitionPhase } | null>(null)
  useEffect(() => {
    let timers: number[] = []
    const clear = () => (timers.forEach(clearTimeout), (timers = []))
    const swap = (next: Path) => {
      setPath(next)
      // Wait for the new page to render, then position it.
      requestAnimationFrame(() => scrollToSection(takePendingSection(), 'instant'))
    }
    const onNavigate = () => {
      const next = readPath()
      // History traversal can fire both popstate and hashchange for one navigation.
      if (next === pathRef.current) return
      pathRef.current = next
      if (reducedMotion() || helloShowing()) {
        swap(next)
        return
      }
      // A second click mid-transition retargets it: the cover stays, the name updates.
      clear()
      setTransition({ to: next, phase: 'cover' })
      timers.push(
        window.setTimeout(() => swap(next), COVER_MS),
        window.setTimeout(() => setTransition({ to: next, phase: 'lift' }), COVER_MS + HOLD_MS),
        window.setTimeout(() => {
          setTransition(null)
          window.dispatchEvent(new Event(TRANSITION_DONE))
        }, COVER_MS + HOLD_MS + LIFT_MS),
      )
    }
    window.addEventListener('hashchange', onNavigate)
    window.addEventListener('popstate', onNavigate)
    return () => {
      clear()
      window.removeEventListener('hashchange', onNavigate)
      window.removeEventListener('popstate', onNavigate)
    }
  }, [])

  // When the first-visit greeting's curtain clears, replay the page entrance in full view.
  const [intro, setIntro] = useState(0)
  useEffect(() => {
    const done = () => setIntro((n) => n + 1)
    window.addEventListener(HELLO_DONE, done)
    window.addEventListener(REPLAY_CONTENT, done) // dev FX menu: "Reset content animation"
    return () => {
      window.removeEventListener(HELLO_DONE, done)
      window.removeEventListener(REPLAY_CONTENT, done)
    }
  }, [])

  useEffect(() => {
    document.title = path === '/43030'
      ? `43030 · ${lang === 'vi' ? 'Hồ sơ học tập' : 'Learning portfolio'} · ${PROFILE.name}`
      : `${PROFILE.name}, ${path === '/' ? PROFILE.role : navLabels[path]}`
  })

  const [showBlur, setShowBlur] = useState(() => window.matchMedia('(min-width: 768px)').matches)
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 768px)')
    const update = () => setShowBlur(wide.matches)
    wide.addEventListener('change', update)
    return () => wide.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    // New page, new content: arm its reveal (plays once per block as it scrolls into view).
    // Not while the greeting covers the page: it would play unseen behind it.
    if (helloShowing()) return
    const raf = requestAnimationFrame(() => watchSections())
    return () => cancelAnimationFrame(raf)
  }, [path, intro])

  return (
    <>
      <Nav path={path} />
      {/* key: remount on navigation (and after the greeting) so the crossfade and headline reveal replay. */}
      <main id="main" tabIndex={-1} key={`${path}-${intro}`} className="page-fade">
        {PAGES[path]()}
        <ContactBlock />
      </main>
      <Footer />
      {transition && (
        <PageTransition label={navLabels[transition.to]} index={PATHS.indexOf(transition.to) + 1} total={PATHS.length} phase={transition.phase} />
      )}
      {/* Soft blur along the bottom of the window while there is more page below (React Bits GradualBlur). */}
      {showBlur && (
        <GradualBlur target="page" position="bottom" height="4rem" strength={1} layers={3} curve="bezier" tint="color-mix(in srgb, var(--canvas) 55%, transparent)" autoHide zIndex={40} />
      )}
      {/* Bracket cursor that locks onto links and buttons (React Bits TargetCursor). Mouse only. */}
      <TargetCursor targetSelector={CURSOR_TARGETS} spinDuration={2.5} hideDefaultCursor parallaxOn cursorColor="#ffffff" blendMode="difference" />
      <Hello />
    </>
  )
}
