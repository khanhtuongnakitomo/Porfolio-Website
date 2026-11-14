import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Nav, Footer } from './components/Chrome'
import { ContactBlock } from './components/ui'
import { Home } from './pages/Home'
import { Work } from './pages/Work'
import { About } from './pages/About'
import { Skills } from './pages/Skills'
import { Credentials } from './pages/Credentials'
import { readPath, scrollToSection, takePendingSection, type Path } from './router'
import { PROFILE } from './data'

const PAGES: Record<Path, { title: string; render: () => ReactNode }> = {
  '/': { title: PROFILE.role, render: () => <Home /> },
  '/work': { title: 'Work', render: () => <Work /> },
  '/about': { title: 'About', render: () => <About /> },
  '/skills': { title: 'Skills', render: () => <Skills /> },
  '/credentials': { title: 'Credentials', render: () => <Credentials /> },
}

export default function App() {
  const [path, setPath] = useState<Path>(readPath)
  const pathRef = useRef(path)

  useEffect(() => {
    const onHash = () => {
      const next = readPath()
      if (next === pathRef.current) {
        scrollToSection(takePendingSection())
        return
      }
      pathRef.current = next
      setPath(next)
      // Wait for the new page to render, then position it.
      requestAnimationFrame(() => scrollToSection(takePendingSection(), 'instant'))
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    document.title = `${PROFILE.name} · ${PAGES[path].title}`
  }, [path])

  return (
    <>
      <Nav path={path} />
      {/* key: remount on navigation so the 200ms crossfade and headline reveal replay. */}
      <main id="main" key={path} className="page-fade">
        {PAGES[path].render()}
        <ContactBlock />
      </main>
      <Footer />
    </>
  )
}
