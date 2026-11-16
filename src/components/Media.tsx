import { useRef } from 'react'

/**
 * Picture slot: shows the image when there is one, otherwise a quiet placeholder that keeps the space,
 * so a picture can be dropped in later (import it in data.ts and set `image`).
 */
export function Shot({ src, alt, label = 'Picture to come', className = '' }: { src?: string; alt: string; label?: string; className?: string }) {
  if (src) return <img src={src} alt={alt} loading="lazy" className={`shot shot--img ${className}`} />
  return (
    <span role="img" aria-label={`${alt} (picture to come)`} className={`shot shot--empty ${className}`}>
      <svg aria-hidden viewBox="0 0 24 24" className="shot__icon">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="9" cy="10" r="1.6" />
        <path d="M4 17l5-5 4 4 3-3 4 4" />
      </svg>
      <span className="shot__text">{label}</span>
    </span>
  )
}

/**
 * Certificate or photo as proof: a thumbnail you can press to see the whole thing.
 * Uses a native <dialog>, so Esc, focus and the backdrop all behave.
 */
export function Proof({ src, title, className = '' }: { src: string; title: string; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className={`proof ${className}`} onClick={() => dialog.current?.showModal()} aria-label={`View ${title} full size`}>
        <img src={src} alt="" loading="lazy" />
        <span className="proof__hint" aria-hidden>
          <svg viewBox="0 0 24 24">
            <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
          </svg>
          View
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
                Open original
              </a>
              <button type="button" className="ghost-link" onClick={() => dialog.current?.close()}>
                Close
              </button>
            </span>
          </figcaption>
        </figure>
      </dialog>
    </>
  )
}
