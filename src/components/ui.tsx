import { useId, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import type { Block } from '../data'
import { useSiteStyle } from '../style'
import { PROFILE } from '../data'

/* ---------- Headline: condensed sans that ends in one serif italic word (§4.3) ---------- */

type HeadingTag = 'h1' | 'h2' | 'h3'

/**
 * `text` may contain "\n" for line breaks; `serif` is appended to the last line.
 * With `reveal`, each line slides up 24px, staggered 60ms, and the serif word arrives last.
 */
export function Headline({
  as: Tag = 'h2',
  text,
  serif,
  className = 'heading',
  reveal = false,
  id,
}: {
  as?: HeadingTag
  text: string
  serif: string
  className?: string
  reveal?: boolean
  id?: string
}) {
  const lines = text.split('\n')
  const serifEl = (i: number) => (
    <span
      className={`serif ${reveal ? 'reveal-line inline-block!' : ''}`}
      style={reveal ? ({ '--i': i } as CSSProperties) : undefined}
    >
      {serif}
    </span>
  )
  if (!reveal) {
    return (
      <Tag id={id} className={className}>
        {lines.map((l, i) => (
          <span key={i} className="block">
            {l}
            {i === lines.length - 1 && (
              <>
                {l ? ' ' : ''}
                {serifEl(0)}
              </>
            )}
          </span>
        ))}
      </Tag>
    )
  }
  return (
    <Tag id={id} className={className}>
      {lines.map((l, i) => (
        <span key={i} className="block">
          <span className="reveal-line inline-block!" style={{ '--i': i } as CSSProperties}>
            {l}
          </span>
          {i === lines.length - 1 && (
            <>
              {l ? ' ' : ''}
              {serifEl(lines.length)}
            </>
          )}
        </span>
      ))}
    </Tag>
  )
}

/* ---------- Small parts ---------- */

export function Stamp({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`stamp text-stamp ${className}`}>{children}</p>
}

/** Stamp + section heading, left-aligned, 28px gap to content (§8.10). */
export function SectionHead({
  stamp,
  text,
  serif,
  as = 'h2',
  className = 'heading',
  aside,
}: {
  stamp?: string
  text: string
  serif: string
  as?: HeadingTag
  className?: string
  aside?: ReactNode
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div>
        {stamp && <Stamp className="mb-4">{stamp}</Stamp>}
        <Headline as={as} text={text} serif={serif} className={className} />
      </div>
      {aside}
    </div>
  )
}

/* ---------- Wells and frames ---------- */

/** Dark product screen with a stamp top-left and an optional title bottom-left. */
export function Screen({
  stamp,
  title,
  children,
  className = '',
}: {
  stamp?: string
  title?: string
  children?: ReactNode
  className?: string
}) {
  return (
    <div className={`well flex flex-col ${className}`}>
      {stamp && <p className="stamp relative z-10 p-4 text-well-muted">{stamp}</p>}
      <div className="relative min-h-0 flex-1">{children}</div>
      {title && <p className="screen-title relative z-10 p-4 pt-0 text-on-well">{title}</p>}
    </div>
  )
}

/* ---------- Architecture: human boxes outlined, AI boxes filled with accent (§8.17) ---------- */

function BlockBox({ b, compact }: { b: Block; compact?: boolean }) {
  const ai = b.kind === 'ai'
  const edge = b.kind === 'io' || b.kind === 'store'
  return (
    <div
      className={`blk ${ai ? 'blk-ai' : edge ? 'blk-edge' : 'blk-human'} min-w-0 rounded-[2px] ${compact ? 'px-2 py-1.5' : 'flex-1 px-3 py-3'} ${
        ai ? 'bg-accent text-on-accent' : edge ? 'border border-dashed border-well-muted text-on-well' : 'border border-on-well text-on-well'
      }`}
    >
      {!compact && (
        <p className={`stamp mb-2 ${ai ? '' : 'text-well-muted'}`}>{ai ? 'MODEL' : b.kind === 'human' ? 'BUILT BY ME' : b.kind === 'store' ? 'STORE' : 'I/O'}</p>
      )}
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

export function Architecture({ blocks, compact = false, label }: { blocks: Block[]; compact?: boolean; label: string }) {
  const desc = `${label} architecture: ${blocks.map((b) => `${b.label}${b.kind === 'ai' ? ' (AI model)' : ''}`).join(', then ')}.`
  if (compact) {
    return (
      <div role="img" aria-label={desc} className="flex flex-wrap items-center gap-y-2 p-4">
        {blocks.map((b, i) => (
          // A wire stays attached to the box it leads into, so wrapped rows never end on a dangling wire.
          <div key={b.label} className="flex items-center">
            {i > 0 && <Wire />}
            <BlockBox b={b} compact />
          </div>
        ))}
      </div>
    )
  }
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

/* ---------- Level meter (skills) ---------- */

export function Meter({ level, max = 5 }: { level: number; max?: number }) {
  return (
    <span className="flex items-center gap-3">
      <span className="flex gap-1" aria-hidden>
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={`meter-seg ${i < level ? 'is-on bg-ink' : 'border border-frame'} h-2.5 w-5 rounded-[2px]`} />
        ))}
      </span>
      <span className="stamp tabular text-stamp">
        {level}/{max}
        <span className="sr-only"> level</span>
      </span>
    </span>
  )
}

/* ---------- Inverse contact block (§8.14) ---------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ContactBlock() {
  const id = useId()
  const studio = useSiteStyle() === 'studio'
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!EMAIL_RE.test(email.trim())) {
      setError('Enter an email address like you@example.com')
      return
    }
    setError('')
    setSent(true)
    // No backend: hand off to the visitor's mail app with their address filled in.
    const subject = encodeURIComponent("Let's build something")
    const body = encodeURIComponent(`Hi ${PROFILE.name.split(' ')[0]},\n\nI'd like to talk about a project.\n\nReply to: ${email.trim()}\n`)
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`
  }

  return (
    <section id="contact" aria-labelledby={`${id}-h`} className="container-x section">
      <div className="inverse-block rounded-tile bg-inverse px-5 py-10 text-center text-on-inverse md:px-12 md:py-16">
        <p className="stamp mb-6 opacity-70">CONTACT · {PROFILE.location.split('·')[0].trim().toUpperCase()}</p>
        <Headline id={`${id}-h`} as="h2" className="contact-display" text={"Let's build"} serif="something." />
        <form onSubmit={submit} noValidate className="contact-form mx-auto mt-10 flex max-w-[520px] flex-col gap-2.5 sm:flex-row">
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
            {studio ? 'Say hi ⏎' : 'Say hi'}
          </button>
        </form>
        <div className="mt-4 min-h-5 text-[15px]" aria-live="polite">
          {error && (
            <p id={`${id}-err`} className="text-on-inverse">
              ⚠ {error}
            </p>
          )}
          {sent && !error && <p>Opening your mail app. If nothing happens, write to {PROFILE.email}.</p>}
        </div>
        <p className="stamp mt-4 opacity-70">
          REPLY WITHIN 2 WORKING DAYS ·{' '}
          <a href={`mailto:${PROFILE.email}`} className="ghost-link font-normal normal-case">
            {PROFILE.email}
          </a>
        </p>
      </div>
    </section>
  )
}
