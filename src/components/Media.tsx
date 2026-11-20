import { useEffect, useRef } from 'react'
import { fill, useT } from '../i18n'

/**
 * Demo clip: fetch and play the video only while it is in view. With reduced motion or Save-Data,
 * the clip stays on the poster.
 */
export function Clip({ src, poster, alt, className = '' }: { src: string; poster: string; alt: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = ref.current
    if (!video) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection
    let inView = false
    const update = () => {
      if (motion.matches || connection?.saveData) {
        if (video.hasAttribute('src')) {
          video.pause()
          video.removeAttribute('src')
          video.load()
        }
      } else if (inView) {
        if (!video.hasAttribute('src')) video.src = src
        void video.play().catch(() => {})
      } else {
        video.pause()
      }
    }
    const io = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1]
      if (!entry) return
      inView = entry.isIntersecting && entry.intersectionRatio > 0
      update()
    }, { threshold: [0, 0.01] })
    io.observe(video)
    motion.addEventListener('change', update)
    connection?.addEventListener('change', update)
    return () => {
      io.disconnect()
      motion.removeEventListener('change', update)
      connection?.removeEventListener('change', update)
      if (video.hasAttribute('src')) {
        video.pause()
        video.removeAttribute('src')
        video.load()
      }
    }
  }, [src])

  return (
    <video
      ref={ref}
      className={`shot shot--img ${className}`}
      poster={poster}
      preload="none"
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
  if (src) return <img src={src} alt={alt} loading="lazy" decoding="async" className={`shot shot--img ${className}`} />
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
export function Proof({ src, title, detail, className = '' }: { src: string; title: string; detail?: string; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const t = useT()
  return (
    <>
      <button type="button" className={`proof ${className}`} onClick={() => dialog.current?.showModal()} aria-label={fill(t.media.viewFull, { title })}>
        <img src={src} alt="" loading="lazy" decoding="async" />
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
          <img src={src} alt={title} loading="lazy" decoding="async" />
          <figcaption className="lightbox__caption">
            <span>{title}</span>
            {detail && <p className="credential-proof-detail hidden text-ink-2">{detail}</p>}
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
