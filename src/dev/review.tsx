/**
 * Review mode (development only). Click "Review" at the bottom right, click any element on the page,
 * say whether you like it, dislike it or want it changed, and why. Comments are saved to
 * design/review-comments.json through the dev server; Claude reads them, edits the site and replies.
 * Replies and "done" states show up here within a few seconds.
 *
 * Mounted outside #root, so it never ends up in screenshots of the site or the FigCraft map.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'

type Kind = 'like' | 'dislike' | 'change'
type Target = { selector: string; component: string; label: string; text: string; html: string }
type Comment = { id: string; created: string; page: string; width: number; kind: Kind; text: string; status: 'open' | 'done'; reply?: string; target: Target }

const API = '/__review'
const KIND: Record<Kind, { label: string; color: string }> = {
  like: { label: 'Like', color: '#2f9e44' },
  dislike: { label: 'Dislike', color: '#e03131' },
  change: { label: 'Change', color: '#e8890c' },
}
const UI = 'data-review-ui'
const page = () => window.location.hash.replace(/^#/, '') || '/'

/* ---------- what was clicked ---------- */

/** React component names from the element up, e.g. "About > Intro > IdCard" (dev builds keep names). */
function componentPath(el: Element) {
  const key = Object.keys(el).find((k) => k.startsWith('__reactFiber$'))
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let f = key ? (el as any)[key] : null
  const names: string[] = []
  while (f) {
    const t = f.type
    if (typeof t === 'function' && t.name && /^[A-Z]/.test(t.name) && !['App', 'Link'].includes(t.name) && names[0] !== t.name) names.unshift(t.name)
    f = f.return
  }
  return names.slice(-4).join(' > ')
}

function selectorOf(el: Element) {
  const parts: string[] = []
  for (let e: Element | null = el; e && e !== document.body; e = e.parentElement) {
    if (e.id && !e.id.startsWith('«') && !e.id.includes(':')) {
      parts.unshift('#' + CSS.escape(e.id))
      break
    }
    const p: Element | null = e.parentElement
    const same = p ? [...p.children].filter((c) => c.tagName === e!.tagName) : []
    parts.unshift(e.tagName.toLowerCase() + (same.length > 1 ? `:nth-of-type(${same.indexOf(e) + 1})` : ''))
  }
  return parts.join(' > ')
}

function labelOf(el: Element) {
  const cls = [...el.classList].filter((c) => !c.includes(':') && !c.includes('[')).slice(0, 2)
  const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)
  return `${el.tagName.toLowerCase()}${cls.length ? '.' + cls.join('.') : ''}${text ? ` "${text}"` : ''}`
}

function describe(el: Element): Target {
  return {
    selector: selectorOf(el),
    component: componentPath(el),
    label: labelOf(el),
    text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 200),
    html: el.outerHTML.replace(/\s+/g, ' ').slice(0, 400),
  }
}

/* ---------- small styled bits (inline so the site's CSS can't touch them) ---------- */

const font = '600 13px/1.35 system-ui, -apple-system, Segoe UI, sans-serif'
const panel: CSSProperties = { background: '#111', color: '#f4f4f4', borderRadius: 12, boxShadow: '0 12px 40px rgba(0,0,0,.35)', font }
const btn = (bg = '#2b2b2b', fg = '#f4f4f4'): CSSProperties => ({ background: bg, color: fg, border: 0, borderRadius: 8, padding: '8px 12px', font, cursor: 'pointer' })

/* ---------- the overlay ---------- */

/** Which comment pins show on the page: all, only open ones, or none. Set from the dev FX menu; remembered. */
export type PinMode = 'all' | 'open' | 'none'
export const PIN_MODES: PinMode[] = ['all', 'open', 'none']
let pinMode: PinMode = (() => {
  try {
    const v = localStorage.getItem('review-pins') as PinMode | null
    return v && PIN_MODES.includes(v) ? v : 'all'
  } catch {
    return 'all'
  }
})()
const pinListeners = new Set<() => void>()
export const reviewPins = () => pinMode
export function setReviewPins(next: PinMode) {
  pinMode = next
  try {
    localStorage.setItem('review-pins', next)
  } catch {
    /* private mode */
  }
  pinListeners.forEach((l) => l())
}
export const subscribeReviewPins = (cb: () => void) => (pinListeners.add(cb), () => void pinListeners.delete(cb))

function Review() {
  const pins = useSyncExternalStore(subscribeReviewPins, reviewPins)
  const [on, setOn] = useState(false)
  const [list, setList] = useState<Comment[]>([])
  const [hover, setHover] = useState<{ rect: DOMRect; name: string } | null>(null)
  const [draft, setDraft] = useState<{ el: Element; x: number; y: number; kind: Kind; text: string } | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [showList, setShowList] = useState(false)
  const [, setTick] = useState(0)
  const textRef = useRef<HTMLTextAreaElement>(null)

  const load = useCallback(() => fetch(API).then((r) => r.json()).then(setList).catch(() => {}), [])
  useEffect(() => {
    load()
    const t = setInterval(load, 2500)
    const re = () => setTick((n) => n + 1)
    window.addEventListener('scroll', re, { passive: true })
    window.addEventListener('resize', re)
    window.addEventListener('hashchange', re)
    return () => (clearInterval(t), window.removeEventListener('scroll', re), window.removeEventListener('resize', re), window.removeEventListener('hashchange', re))
  }, [load])

  // Picking: highlight on hover, open the composer on click, and keep the page from reacting.
  useEffect(() => {
    if (!on) return
    const inUi = (e: Event) => (e.target as Element)?.closest?.(`[${UI}]`)
    const move = (e: MouseEvent) => {
      if (inUi(e) || draft) return
      const el = e.target as Element
      setHover({ rect: el.getBoundingClientRect(), name: componentPath(el) || labelOf(el) })
    }
    const click = (e: MouseEvent) => {
      if (inUi(e)) return
      e.preventDefault()
      e.stopPropagation()
      if (draft) return
      setDraft({ el: e.target as Element, x: e.clientX, y: e.clientY, kind: 'change', text: '' })
      setHover(null)
      setTimeout(() => textRef.current?.focus(), 0)
    }
    const key = (e: KeyboardEvent) => e.key === 'Escape' && (draft ? setDraft(null) : setOn(false))
    document.addEventListener('mousemove', move, true)
    document.addEventListener('click', click, true)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousemove', move, true)
      document.removeEventListener('click', click, true)
      document.removeEventListener('keydown', key)
    }
  }, [on, draft])

  const save = async () => {
    if (!draft || !draft.text.trim()) return
    await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: page(), width: window.innerWidth, kind: draft.kind, text: draft.text.trim(), target: describe(draft.el) }),
    })
    setDraft(null)
    load()
  }
  const remove = async (id: string) => {
    await fetch(`${API}?id=${id}`, { method: 'DELETE' })
    load()
  }

  const here = list.filter((c) => c.page === page() && (pins === 'all' || (pins === 'open' && c.status !== 'done')))
  const openCount = list.filter((c) => c.status === 'open').length
  const find = (c: Comment) => {
    try {
      return document.querySelector(c.target.selector)
    } catch {
      return null
    }
  }

  return (
    <div {...{ [UI]: '' }}>
      {/* Hover highlight */}
      {on && hover && !draft && (
        <>
          <div style={{ position: 'fixed', left: hover.rect.left, top: hover.rect.top, width: hover.rect.width, height: hover.rect.height, outline: '2px solid #4dabf7', background: 'rgba(77,171,247,.08)', pointerEvents: 'none', zIndex: 2147483000 }} />
          <div style={{ ...panel, position: 'fixed', left: Math.max(4, hover.rect.left), top: Math.max(4, hover.rect.top - 28), padding: '4px 8px', pointerEvents: 'none', zIndex: 2147483001 }}>{hover.name}</div>
        </>
      )}

      {/* Pins on this page */}
      {here.map((c, i) => {
        const el = find(c)
        if (!el) return null
        const r = el.getBoundingClientRect()
        const color = c.status === 'done' ? '#868e96' : KIND[c.kind].color
        return (
          <div key={c.id} style={{ position: 'fixed', left: Math.max(4, r.left - 10), top: Math.max(4, r.top - 10), zIndex: 2147483002 }}>
            <button onClick={() => setOpen(open === c.id ? null : c.id)} title={c.text} style={{ ...btn(color), width: 26, height: 26, padding: 0, borderRadius: 13, border: '2px solid #fff', boxShadow: '0 2px 6px rgba(0,0,0,.3)' }}>
              {c.status === 'done' ? '✓' : i + 1}
            </button>
            {open === c.id && (
              <div style={{ ...panel, position: 'absolute', top: 32, left: 0, width: 300, padding: 12 }}>
                <div style={{ color: KIND[c.kind].color }}>
                  {KIND[c.kind].label} · {c.status === 'done' ? 'done' : 'open'}
                </div>
                <div style={{ marginTop: 6, fontWeight: 400 }}>{c.text}</div>
                {c.reply && <div style={{ marginTop: 10, padding: 8, background: '#222', borderRadius: 8, fontWeight: 400 }}>Claude: {c.reply}</div>}
                <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
                  <button style={btn()} onClick={() => remove(c.id)}>Delete</button>
                  <button style={btn()} onClick={() => setOpen(null)}>Close</button>
                </div>
              </div>
            )}
          </div>
        )
      })}

      {/* Composer */}
      {draft && (
        <div style={{ ...panel, position: 'fixed', left: Math.min(draft.x, window.innerWidth - 340), top: Math.min(draft.y + 12, window.innerHeight - 260), width: 320, padding: 12, zIndex: 2147483003 }}>
          <div style={{ opacity: 0.7, marginBottom: 8 }}>{componentPath(draft.el) || labelOf(draft.el)}</div>
          <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
            {(Object.keys(KIND) as Kind[]).map((k) => (
              <button key={k} onClick={() => setDraft({ ...draft, kind: k })} style={btn(draft.kind === k ? KIND[k].color : '#2b2b2b')}>
                {KIND[k].label}
              </button>
            ))}
          </div>
          <textarea
            ref={textRef}
            value={draft.text}
            onChange={(e) => setDraft({ ...draft, text: e.target.value })}
            onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key === 'Enter' && save()}
            placeholder="What do you like or not, and why?"
            rows={4}
            style={{ width: '100%', boxSizing: 'border-box', background: '#222', color: '#f4f4f4', border: '1px solid #444', borderRadius: 8, padding: 8, font: '400 14px/1.4 system-ui, sans-serif', resize: 'vertical' }}
          />
          <div style={{ display: 'flex', gap: 6, marginTop: 8, justifyContent: 'flex-end' }}>
            <button style={btn()} onClick={() => setDraft(null)}>Cancel</button>
            <button style={btn('#93f25a', '#111')} onClick={save}>Save (Ctrl+Enter)</button>
          </div>
        </div>
      )}

      {/* List of every comment */}
      {showList && (
        <div style={{ ...panel, position: 'fixed', right: 16, bottom: 72, width: 360, maxHeight: '60vh', overflow: 'auto', padding: 12, zIndex: 2147483003 }}>
          {list.length === 0 && <div style={{ fontWeight: 400 }}>No comments yet.</div>}
          {[...list].reverse().map((c) => (
            <div key={c.id} style={{ padding: '8px 0', borderBottom: '1px solid #2b2b2b' }}>
              <div>
                <span style={{ color: c.status === 'done' ? '#868e96' : KIND[c.kind].color }}>{KIND[c.kind].label}</span> · {c.page} · {c.target.component || c.target.label}
              </div>
              <div style={{ fontWeight: 400, marginTop: 4 }}>{c.text}</div>
              {c.reply && <div style={{ fontWeight: 400, marginTop: 6, opacity: 0.8 }}>Claude: {c.reply}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div style={{ ...panel, position: 'fixed', right: 16, bottom: 16, padding: 6, display: 'flex', gap: 6, zIndex: 2147483004 }}>
        <button style={btn(on ? '#4dabf7' : '#2b2b2b', on ? '#111' : '#f4f4f4')} onClick={() => (setOn(!on), setDraft(null), setHover(null))}>
          {on ? 'Reviewing: click an element (Esc to stop)' : 'Review'}
        </button>
        <button style={btn()} onClick={() => setShowList(!showList)}>
          {openCount} open · {list.length} total
        </button>
      </div>
    </div>
  )
}

export function mountReview() {
  const host = document.createElement('div')
  host.setAttribute(UI, '')
  host.setAttribute('data-dev-ui', '') // no click sounds, sparks or reveal on the review tools
  document.body.appendChild(host)
  createRoot(host).render(<Review />)
}
