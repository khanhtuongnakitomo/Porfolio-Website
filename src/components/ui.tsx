import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Block } from '../data'
import { PROFILE } from '../data'
import { fill, useT } from '../i18n'

/* ---------- Headline: condensed sans, one face, no accent word ---------- */

type HeadingTag = 'h1' | 'h2' | 'h3'

/**
 * `text` may contain "\n" for line breaks. `muted` is an optional last line in the secondary ink,
 * for a quieter second clause. With `reveal`, each line slides up 24px, staggered 60ms.
 */
export function Headline({
  as: Tag = 'h2',
  text,
  muted,
  className = 'heading',
  reveal = false,
  id,
}: {
  as?: HeadingTag
  text: string
  muted?: string
  className?: string
  reveal?: boolean
  id?: string
}) {
  const lines: [string, boolean][] = [...text.split('\n').map((l): [string, boolean] => [l, false]), ...(muted ? [[muted, true] as [string, boolean]] : [])]
  return (
    <Tag id={id} className={className}>
      {lines.map(([l, isMuted], i) => (
        <span key={i} className={`block ${isMuted ? 'muted' : ''}`}>
          {reveal ? (
            <span className="reveal-line inline-block!" style={{ '--i': i } as CSSProperties}>
              {l}
            </span>
          ) : (
            l
          )}
        </span>
      ))}
    </Tag>
  )
}

/* ---------- Small parts ---------- */

export function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`stamp text-stamp ${className}`}>{children}</p>
}

/** Optional label + section heading, left-aligned, 28px gap to content. */
export function SectionHead({
  label,
  title,
  muted,
  as = 'h2',
  className = 'heading',
  aside,
  id,
}: {
  label?: string
  title: string
  muted?: string
  as?: HeadingTag
  className?: string
  aside?: ReactNode
  id?: string
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div>
        {label && <Label className="mb-3">{label}</Label>}
        <Headline as={as} id={id} text={title} muted={muted} className={className} />
      </div>
      {aside}
    </div>
  )
}

/* ---------- Filter keys (Projects, Journey) ---------- */

export function FilterKeys<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; label: string; count: number }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="nav-keys sk-filter inline-flex flex-wrap"
      data-lenis-prevent-horizontal=""
      onFocus={({ target, currentTarget: row }) => {
        if (!target.matches('button:focus-visible') || row.scrollWidth <= row.clientWidth) return
        const key = target.getBoundingClientRect()
        const plate = row.getBoundingClientRect()
        if (key.left < plate.left || key.right > plate.right) {
          target.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })
        }
      }}
    >
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label} <span className="data opacity-70">{o.count}</span>
        </button>
      ))}
    </div>
  )
}

/** A prize badge: the result in the accent, the event beside it. */
export function PrizeLine({ prize, className = '' }: { prize: { result: string; event: string; year: string }; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${className}`}>
      <span className="tag">{prize.result}</span>
      <span className="text-[15px] font-medium text-ink-2">
        {prize.event}, {prize.year}
      </span>
    </p>
  )
}

/* ---------- Schematic: how a project works, as a plain numbered flow ---------- */

/**
 * The steps in the order the data flows, left to right (top to bottom on phones), joined by arrows.
 * Every step shows its full name and what it does; a small coloured tag says what kind of part it is.
 * Deliberately plain: the content is the point.
 */
export function Schematic({ blocks, label, n, note }: { blocks: Block[]; label: string; n: number; note: string }) {
  const t = useT()
  const KIND_LABEL: Record<Block['kind'], string> = t.schem.kinds
  return (
    <figure className="flow">
      <figcaption className="flow__head">
        <span className="flow__fig">
          {t.schem.fig} {String(n).padStart(2, '0')}
        </span>
        <span>{fill(t.schem.path, { name: label })}</span>
      </figcaption>
      <ol className="flow__steps">
        {blocks.map((b, i) => (
          <li key={b.label} className={`flow__step flow__step--${b.kind}`}>
            <span className="flow__top">
              <span className="flow__num">{i + 1}</span>
              <span className="flow__kind">{KIND_LABEL[b.kind]}</span>
            </span>
            <span className="flow__label">{b.label}</span>
            <span className="flow__sub">{b.sub}</span>
          </li>
        ))}
      </ol>
      <p className="flow__note">{note}</p>
    </figure>
  )
}

/* ---------- Contact block ---------- */

export function ContactBlock() {
  const id = useId()
  const t = useT()
  const address = useRef<HTMLAnchorElement>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 3500)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
    } catch {
      // Clipboard blocked: select the address so it can be copied by hand.
      if (address.current) window.getSelection()?.selectAllChildren(address.current)
    }
  }

  return (
    <section id="contact" aria-labelledby={`${id}-h`} className="container-x section">
      {/* The question on the left, my address on the right. */}
      <div className="inverse-block grid items-center gap-x-12 gap-y-8 rounded-tile bg-inverse px-6 py-8 text-on-inverse md:px-10 md:py-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Headline id={`${id}-h`} as="h2" className="heading-sm" text={t.contact.heading} />
          <p className="mt-3 max-w-[46ch] text-[16px] leading-snug opacity-80">{t.contact.text}</p>
        </div>
        <div>
          <a
            ref={address}
            href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(t.contact.subject)}`}
            className="contact-email card-title inline-block underline decoration-1 underline-offset-[6px]"
          >
            {PROFILE.email}
          </a>
          <div className="mt-6">
            <button type="button" className="pill pill-primary" onClick={copy}>
              <span aria-live="polite">{copied ? t.contact.copied : t.contact.copy}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
