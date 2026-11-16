import { useEffect, useRef, useState } from 'react'
import { fill, useT } from '../i18n'

/**
 * Demo clip, loaded the light way: only the poster image comes with the page. The video file is
 * fetched when the clip is about to scroll into view, plays muted in a loop while visible and
 * pauses off screen. With reduced motion (or Save-Data) it stays on the poster.
 */
export function Clip({ src, poster, alt, className = '' }: { src: string; poster: string; alt: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [near, setNear] = useState(false)
  const still =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true)

  useEffect(() => {
    const v = ref.current
    if (!v || still) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true)
          void v.play().catch(() => {})
        } else v.pause()
      },
      { rootMargin: '300px 0px' },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [still])

  return (
    <video
      ref={ref}
      className={`shot shot--img ${className}`}
      poster={poster}
      src={near ? src : undefined}
      preload="none"
      autoPlay={near}
      muted
      loop
      playsInline
      aria-label={alt}
    />
  )
}

/**
 * Picture slot: shows the image when there is one, otherwise a quiet placeholder that keeps the space,
 * so a picture can be dropped in later (import it in data.ts and set `image`).
 */
export function Shot({ src, alt, label, className = '' }: { src?: string; alt: string; label?: string; className?: string }) {
  const t = useT()
  if (src) return <img src={src} alt={alt} loading="lazy" className={`shot shot--img ${className}`} />
  return (
    <span role="img" aria-label={`${alt} ${t.media.soon}`} className={`shot shot--empty ${className}`}>
      <svg aria-hidden viewBox="0 0 24 24" className="shot__icon">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="9" cy="10" r="1.6" />
        <path d="M4 17l5-5 4 4 3-3 4 4" />
      </svg>
      <span className="shot__text">{label ?? t.media.pictureSoon}</span>
    </span>
  )
}

/**
 * Certificate or photo as proof: a thumbnail you can press to see the whole thing.
 * Uses a native <dialog>, so Esc, focus and the backdrop all behave.
 */
export function Proof({ src, title, className = '' }: { src: string; title: string; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const t = useT()
  return (
    <>
      <button type="button" className={`proof ${className}`} onClick={() => dialog.current?.showModal()} aria-label={fill(t.media.viewFull, { title })}>
        <img src={src} alt="" loading="lazy" />
        <span className="proof__hint" aria-hidden>
          <svg viewBox="0 0 24 24">
            <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
          </svg>
          {t.media.view}
        </span>
      </button>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={title}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <figure className="lightbox__figure">
          <img src={src} alt={title} />
          <figcaption className="lightbox__caption">
            <span>{title}</span>
            <span className="flex gap-4">
              <a href={src} target="_blank" rel="noreferrer" className="ghost-link">
                {t.media.original}
              </a>
              <button type="button" className="ghost-link" onClick={() => dialog.current?.close()}>
                {t.media.close}
              </button>
            </span>
          </figcaption>
        </figure>
      </dialog>
    </>
  )
}
