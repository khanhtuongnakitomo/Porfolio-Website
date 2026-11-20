import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { scrollToSection } from '../router'
import { dockPos, subscribeDockPos, TOGGLE_FX_MENU } from '../fx/dockpos'
import { useT } from '../i18n'

/**
 * Work page dock: a disk drive tray fixed to the bottom of the window. Each case file is a mini floppy disk,
 * then the smaller builds, prizes and certificates, and a key back to the top. Idea from the React Bits Dock:
 * items swell as the cursor passes (neighbours too), and the name shows on a strip of yellow tape. A green LED
 * marks the section you are reading. The dock slides in once you are past the page header and steps aside
 * when the contact form comes up, so it never covers it.
 */
export type DockItem = { id: string; label: string; kind: 'disk' | 'builds' | 'prizes' | 'certs' | 'top' | 'dev'; num?: string; color?: string }

const BASE = 46
const MAX = 72
const RANGE = 150

function Icon({ item }: { item: DockItem }) {
  if (item.kind === 'disk')
    return (
      <svg viewBox="0 0 40 40" className="dock__svg" aria-hidden>
        <path d="M5 2h27l6 6v27a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3z" fill={item.color ?? '#2a2828'} />
        <path d="M5 2h27l6 6v2H2V5a3 3 0 0 1 3-3z" fill="rgba(255,255,255,.12)" />
        <rect x="11" y="2" width="17" height="12" rx="1" fill="url(#dock-metal)" />
        <rect x="21.5" y="4" width="3.5" height="8" rx=".6" fill={item.color ?? '#2a2828'} />
        <rect x="6" y="19" width="28" height="16" rx="1.5" fill="#fbfaf6" />
        <text x="20" y="31" textAnchor="middle" className="dock__num">
          {item.num}
        </text>
      </svg>
    )
  if (item.kind === 'builds')
    return (
      <svg viewBox="0 0 40 40" className="dock__svg" aria-hidden>
        <rect x="9" y="5" width="24" height="18" rx="3" fill="#8f8a85" transform="rotate(-8 21 14)" />
        <rect x="7" y="10" width="26" height="20" rx="3" fill="#cfcac4" transform="rotate(4 20 20)" />
        <rect x="6" y="14" width="28" height="21" rx="3" fill="#fbfaf6" />
        <rect x="9" y="17" width="22" height="9" rx="1.5" fill="#2a2828" />
        <rect x="9" y="28" width="14" height="2.5" rx="1.2" fill="#8f8a85" />
      </svg>
    )
  if (item.kind === 'prizes')
    return (
      <svg viewBox="0 0 40 40" className="dock__svg" aria-hidden>
        <path d="M13 21l-4 16 6-3 3 5 3-14zM27 21l4 16-6-3-3 5-3-14z" fill="#c43d18" />
        <circle cx="20" cy="16" r="13" fill="url(#dock-gold)" />
        <circle cx="20" cy="16" r="9.5" fill="none" stroke="#7a5200" strokeWidth="1" strokeDasharray="2 2" />
        <path d="M20 10l1.8 3.7 4 .6-2.9 2.8.7 4L20 19.2 16.4 21l.7-4-2.9-2.8 4-.6z" fill="#7a5200" />
      </svg>
    )
  if (item.kind === 'certs')
    return (
      <svg viewBox="0 0 40 40" className="dock__svg" aria-hidden>
        <rect x="5" y="7" width="30" height="24" rx="2" fill="#fbfaf6" />
        <rect x="9" y="12" width="16" height="2.5" rx="1.2" fill="#2a2828" />
        <rect x="9" y="17" width="20" height="2" rx="1" fill="#b5ab98" />
        <rect x="9" y="21" width="12" height="2" rx="1" fill="#b5ab98" />
        <path d="M27 28l-2 9 4-2 4 2-2-9z" fill="#2f4f8f" />
        <circle cx="29" cy="27" r="5.5" fill="#4a72c4" stroke="#fbfaf6" strokeWidth="1.5" />
      </svg>
    )
  if (item.kind === 'dev')
    return (
      <svg viewBox="0 0 40 40" className="dock__svg" aria-hidden>
        <path
          d="M20 13.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zm11.3 9.1l2.7 2.1-2.6 4.5-3.2-1.2a10.6 10.6 0 0 1-3.1 1.8L24.6 33h-5.2l-.5-3.3a10.6 10.6 0 0 1-3.1-1.8L12.6 29 10 24.6l2.7-2.1a10.8 10.8 0 0 1 0-3.6L10 16.8l2.6-4.5 3.2 1.2a10.6 10.6 0 0 1 3.1-1.8l.5-3.3h5.2l.5 3.3a10.6 10.6 0 0 1 3.1 1.8l3.2-1.2 2.6 4.5-2.7 2.1a10.8 10.8 0 0 1 0 3.6z"
          fill="currentColor"
          fillRule="evenodd"
        />
      </svg>
    )
  return (
    <svg viewBox="0 0 40 40" className="dock__svg" aria-hidden>
      <path d="M20 29V12M13 18l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function WorkDock({ items, startAfter, hideAt }: { items: DockItem[]; startAfter: string; hideAt: string }) {
  const listRef = useRef<HTMLUListElement>(null)
  const caseListRef = useRef<HTMLDivElement>(null)
  const sizes = useRef<number[]>([])
  const [shown, setShown] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const preferredPos = useSyncExternalStore(subscribeDockPos, dockPos)
  const [wide, setWide] = useState(() => !window.matchMedia('(max-width: 767px)').matches)
  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)')
    const update = () => setWide(!media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const pos = wide ? preferredPos : 'bottom'
  const t = useT()
  const vertical = pos === 'left' || pos === 'right'
  // Dev server only: a gear key that opens the FX test menu.
  const all: DockItem[] = wide && import.meta.env.DEV ? [...items, { id: 'dev-menu', label: t.dock.dev, kind: 'dev' }] : items

  // Show once the page header has scrolled away; step aside while the contact form is on screen.
  useEffect(() => {
    let pastHead = false
    let atContact = false
    const update = () => setShown(pastHead && !atContact)
    const head = document.getElementById(startAfter)
    const contact = document.getElementById(hideAt)
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === head) pastHead = !e.isIntersecting && e.boundingClientRect.top < 0
        if (e.target === contact) atContact = e.isIntersecting
      }
      update()
    }, { rootMargin: wide ? '0px' : `0px 0px ${import.meta.env.DEV ? 150 : 100}px` })
    if (head) io.observe(head)
    if (contact) io.observe(contact)
    return () => io.disconnect()
  }, [startAfter, hideAt, wide])

  // Scroll spy: on phones, use a line at mid-viewport (observer percentages resolve against width).
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e)
    let io: IntersectionObserver
    const observe = () => {
      io?.disconnect()
      const middle = Math.round(window.innerHeight / 2)
      io = new IntersectionObserver(
        (entries) => {
          const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
          if (hit) setActive(hit.target.id)
        },
        { rootMargin: wide ? '-45% 0px -50% 0px' : `-${middle}px 0px -${window.innerHeight - middle - 1}px` },
      )
      els.forEach((e) => io.observe(e))
    }
    observe()
    if (!wide) window.addEventListener('resize', observe)
    return () => {
      io.disconnect()
      if (!wide) window.removeEventListener('resize', observe)
    }
  }, [items, wide])

  // Magnification: each item eases toward a size set by its distance from the cursor (cosine falloff).
  useEffect(() => {
    const list = listRef.current
    if (!list || !wide) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || still) return
    const btns = () => [...list.querySelectorAll<HTMLElement>('.dock__btn')]
    let pointer: number | null = null
    let centers: number[] = []
    let raf = 0
    const measure = () => {
      // Centres along the dock's axis, measured when the cursor arrives and every item is at rest size.
      centers = btns().map((b) => {
        const r = b.getBoundingClientRect()
        return vertical ? r.top + r.height / 2 : r.left + r.width / 2
      })
    }
    const frame = () => {
      raf = 0
      let moving = false
      btns().forEach((b, i) => {
        const d = pointer == null ? Infinity : Math.abs(pointer - centers[i])
        const t = d < RANGE ? Math.cos((d / RANGE) * (Math.PI / 2)) : 0
        const goal = BASE + (MAX - BASE) * t
        const now = sizes.current[i] ?? BASE
        const next = now + (goal - now) * 0.25
        sizes.current[i] = Math.abs(goal - next) < 0.2 ? goal : next
        if (sizes.current[i] !== goal) moving = true
        b.style.setProperty('--size', `${sizes.current[i].toFixed(2)}px`)
      })
      if (moving) raf = requestAnimationFrame(frame)
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      if (pointer == null) measure()
      pointer = vertical ? e.clientY : e.clientX
      kick()
    }
    const onLeave = () => {
      pointer = null
      kick()
    }
    list.addEventListener('pointermove', onMove)
    list.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      list.removeEventListener('pointermove', onMove)
      list.removeEventListener('pointerleave', onLeave)
    }
  }, [items, vertical, wide])

  const go = (it: DockItem) => {
    if (it.kind === 'dev') {
      window.dispatchEvent(new Event(TOGGLE_FX_MENU))
      return
    }
    const behavior = !wide && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    scrollToSection(it.kind === 'top' ? null : it.id, behavior)
  }

  const navProps = {
    'aria-label': t.dock.label,
    className: 'dock',
    'data-pos': pos,
    'data-shown': shown || undefined,
    'data-no-reveal': '',
    inert: !shown,
  }

  if (!wide) {
    const cases = items.filter((it) => it.kind === 'disk')
    const sections = items.filter((it) => it.kind !== 'disk')
    const caseActive = cases.some((it) => it.id === active)

    return createPortal(
      <nav {...navProps} data-dev={import.meta.env.DEV || undefined}>
        <ul className="dock__tray dock__phone-tray">
          {cases.length > 0 && (
            <li>
              <button
                type="button"
                className="dock__key"
                aria-current={caseActive ? 'location' : undefined}
                popoverTarget="dock-case-files"
              >
                {t.dock.projects}
              </button>
              {shown && (
                <div id="dock-case-files" ref={caseListRef} className="dock__case-panel" popover="auto" data-lenis-prevent="">
                  <ul className="dock__case-list">
                    {cases.map((it) => (
                      <li key={it.id}>
                        <button
                          type="button"
                          className="dock__key dock__case-key"
                          aria-current={active === it.id ? 'location' : undefined}
                          onClick={() => {
                            caseListRef.current?.hidePopover()
                            go(it)
                          }}
                        >
                          <span className="data">{it.num}</span>
                          {it.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          )}
          {sections.map((it) => (
            <li key={it.id}>
              <button
                type="button"
                className="dock__key"
                aria-label={it.kind === 'top' ? it.label : undefined}
                aria-current={active === it.id ? 'location' : undefined}
                onClick={() => go(it)}
              >
                {it.kind === 'top' ? t.dock.topShort : it.kind === 'builds' ? t.dock.builds : it.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>,
      document.body,
    )
  }

  // Rendered into <body>: inside <main> it would sit under the bottom blur (main is its own stacking context).
  return createPortal(
    <nav {...navProps}>
      <svg width="0" height="0" aria-hidden className="absolute">
        <defs>
          <linearGradient id="dock-metal" x1="0" x2="1">
            <stop offset="0" stopColor="#8d8d8d" />
            <stop offset=".35" stopColor="#ececec" />
            <stop offset=".6" stopColor="#bdbdbd" />
            <stop offset="1" stopColor="#9a9a9a" />
          </linearGradient>
          <radialGradient id="dock-gold" cx=".35" cy=".3">
            <stop offset="0" stopColor="#fff2b3" />
            <stop offset=".5" stopColor="#f6c945" />
            <stop offset="1" stopColor="#d9a31c" />
          </radialGradient>
        </defs>
      </svg>
      <ul ref={listRef} className="dock__tray">
        {all.map((it) => (
          <li key={it.id} className={`dock__item ${it.kind === 'builds' || it.kind === 'dev' ? 'dock__item--split' : ''}`}>
            <button
              type="button"
              className={`dock__btn dock__btn--${it.kind}`}
              style={{ '--size': `${BASE}px` } as CSSProperties}
              aria-label={it.label}
              aria-current={active === it.id ? 'location' : undefined}
              onClick={() => go(it)}
            >
              <Icon item={it} />
              <span className="dock__tape">{it.label}</span>
              <span className="dock__led" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </nav>,
    document.body,
  )
}
