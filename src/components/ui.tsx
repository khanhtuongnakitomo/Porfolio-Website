import { useId, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ContactBlock() {
  const id = useId()
  const t = useT()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!EMAIL_RE.test(email.trim())) {
      setError(t.contact.error)
      return
    }
    setError('')
    setSent(true)
    // No backend: hand off to the visitor's mail app with their address filled in.
    const subject = encodeURIComponent(t.contact.subject)
    const body = encodeURIComponent(`Hi ${PROFILE.firstName},\n\n\n\nReply to: ${email.trim()}\n`)
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`
  }

  return (
    <section id="contact" aria-labelledby={`${id}-h`} className="container-x section">
      {/* Compact: the question and note on the left, the email form on the right. */}
      <div className="inverse-block grid items-center gap-x-12 gap-y-6 rounded-tile bg-inverse px-6 py-8 text-on-inverse md:px-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Headline id={`${id}-h`} as="h2" className="heading-sm" text={t.contact.heading} />
          <p className="mt-3 max-w-[46ch] text-[16px] leading-snug opacity-80">
            {t.contact.text}{' '}
            <a href={`mailto:${PROFILE.email}`} className="underline underline-offset-4">
              {PROFILE.email}
            </a>
            .
          </p>
        </div>
        <div>
          <form onSubmit={submit} noValidate className="contact-form flex w-full flex-col gap-2.5 sm:flex-row">
            <label htmlFor={`${id}-email`} className="sr-only">
              {t.contact.label}
            </label>
            <input
              id={`${id}-email`}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (error) setError('')
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-err` : undefined}
              className="input min-w-0 flex-1 text-left"
            />
            <button type="submit" className="pill pill-primary">
              {t.contact.send}
            </button>
          </form>
          <div className="mt-2 min-h-5 text-[14px]" aria-live="polite">
            {error && (
              <p id={`${id}-err`} className="text-on-inverse">
                {error}
              </p>
            )}
            {sent && !error && <p>{fill(t.contact.sent, { email: PROFILE.email })}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}
