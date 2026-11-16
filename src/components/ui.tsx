import { useId, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import type { Block } from '../data'
import { PROFILE } from '../data'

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
    <div role="group" aria-label={label} className="nav-keys sk-filter inline-flex flex-wrap">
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

/* ---------- Architecture: my blocks outlined, the model block filled with accent ---------- */

const KIND_LABEL: Record<Block['kind'], string> = { ai: 'Model', human: 'Built by me', store: 'Storage', io: 'In / out' }

function BlockBox({ b, compact }: { b: Block; compact?: boolean }) {
  const ai = b.kind === 'ai'
  const edge = b.kind === 'io' || b.kind === 'store'
  return (
    <div
      className={`blk min-w-0 rounded-[2px] ${compact ? 'px-2 py-1.5' : 'flex-1 px-3 py-3'} ${
        ai ? 'bg-accent text-on-accent' : edge ? 'border border-dashed border-well-muted text-on-well' : 'border border-on-well text-on-well'
      }`}
    >
      {!compact && <p className={`mb-2 text-[13px] font-semibold ${ai ? '' : 'text-well-muted'}`}>{KIND_LABEL[b.kind]}</p>}
      <p className={`${compact ? 'text-[12px]' : 'text-[15px]'} leading-tight font-bold`}>{b.label}</p>
      {!compact && <p className={`mt-1 text-[13px] leading-snug ${ai ? '' : 'text-well-muted'}`}>{b.sub}</p>}
    </div>
  )
}

const Wire = ({ vertical }: { vertical?: boolean }) =>
  vertical ? (
    <span aria-hidden className="mx-auto block h-4 w-0 border-l border-dashed border-well-muted" />
  ) : (
    <span aria-hidden className="block w-4 shrink-0 self-center border-t border-dashed border-well-muted" />
  )

export function Architecture({ blocks, label }: { blocks: Block[]; label: string }) {
  const desc = `${label} architecture: ${blocks.map((b) => `${b.label}${b.kind === 'ai' ? ' (model)' : ''}`).join(', then ')}.`
  return (
    <div role="img" aria-label={desc} className="flex flex-col p-5 md:flex-row md:items-stretch md:p-6">
      {blocks.map((b, i) => (
        <div key={b.label} className="contents">
          {i > 0 && (
            <>
              <span className="md:hidden">
                <Wire vertical />
              </span>
              <span className="hidden md:flex">
                <Wire />
              </span>
            </>
          )}
          <BlockBox b={b} />
        </div>
      ))}
    </div>
  )
}

/* ---------- Contact block ---------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ContactBlock() {
  const id = useId()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!EMAIL_RE.test(email.trim())) {
      setError('Enter an email address, like you@example.com')
      return
    }
    setError('')
    setSent(true)
    // No backend: hand off to the visitor's mail app with their address filled in.
    const subject = encodeURIComponent('Hello from your portfolio')
    const body = encodeURIComponent(`Hi ${PROFILE.firstName},\n\n\n\nReply to: ${email.trim()}\n`)
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`
  }

  return (
    <section id="contact" aria-labelledby={`${id}-h`} className="container-x section">
      <div className="inverse-block rounded-tile bg-inverse px-5 py-12 text-center text-on-inverse md:px-12 md:py-16">
        <Headline id={`${id}-h`} as="h2" className="contact-display" text="Hiring an intern, or building a team?" />
        <p className="mx-auto mt-5 max-w-[46ch] text-[18px] leading-snug opacity-80">
          Leave your email and I’ll write back within two working days. Or email me directly at{' '}
          <a href={`mailto:${PROFILE.email}`} className="underline underline-offset-4">
            {PROFILE.email}
          </a>
          .
        </p>
        <form onSubmit={submit} noValidate className="contact-form mx-auto mt-9 flex max-w-[520px] flex-col gap-2.5 sm:flex-row">
          <label htmlFor={`${id}-email`} className="sr-only">
            Your email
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
            Send
          </button>
        </form>
        <div className="mt-4 min-h-5 text-[15px]" aria-live="polite">
          {error && (
            <p id={`${id}-err`} className="text-on-inverse">
              {error}
            </p>
          )}
          {sent && !error && <p>Opening your mail app. If nothing happens, write to {PROFILE.email}.</p>}
        </div>
      </div>
    </section>
  )
}
