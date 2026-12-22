import { useEffect, useRef, useState } from 'react'
import { SectionHead } from './ui'
import { PROFILE } from '../data'
import { fill, useT } from '../i18n'
import widePoster from '../assets/video/intro.jpg'
import phonePoster from '../assets/video/intro-phone.jpg'

const PHONE = '(max-width: 767px)'

/** The 70-second introduction. Nothing downloads until it is played; phones get the vertical cut. */
export function Film() {
  const t = useT()
  const video = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches)

  useEffect(() => {
    const media = window.matchMedia(PHONE)
    const update = () => setPhone(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  // Turning the phone or resizing past the breakpoint swaps the cut: go back to its poster.
  useEffect(() => setStarted(false), [phone])

  // Scrolling away pauses it, so the sound never plays from off screen.
  useEffect(() => {
    const el = video.current
    if (!el || !started) return
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && !document.fullscreenElement) el.pause()
    })
    io.observe(el)
    return () => io.disconnect()
  }, [started])

  const play = () => {
    setStarted(true)
    video.current?.focus()
    void video.current?.play().catch(() => {})
  }

  return (
    <section id="film" aria-labelledby="film-h" className="container-x section">
      <SectionHead id="film-h" title={t.about.film} />
      <div className="film">
        <video
          key={phone ? 'phone' : 'wide'}
          ref={video}
          src={phone ? '/intro-phone.mp4' : '/intro.mp4'}
          poster={phone ? phonePoster : widePoster}
          preload="none"
          playsInline
          controls={started}
          tabIndex={started ? 0 : -1}
          aria-label={fill(t.about.filmLabel, { name: PROFILE.name })}
          onEnded={() => {
            setStarted(false)
            video.current?.load()
          }}
        />
        {!started && (
          <button type="button" className="film__play" onClick={play}>
            <span className="pill pill-secondary">
              <svg aria-hidden viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
                <path d="M3 1.5v13l11-6.5z" />
              </svg>
              {t.about.filmPlay}
            </span>
          </button>
        )}
      </div>
    </section>
  )
}
