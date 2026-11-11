import { useCallback, useEffect, useRef, useState } from 'react'
import { Eraser, GripHorizontal, LayoutGrid, MousePointer2, PenLine, StickyNote, X } from 'lucide-react'
import type { Tool } from '../tool-context'
import { sound } from '../sound'

export const BACKGROUNDS = [
  { id: 'dots', label: 'Dot grid' },
  { id: 'grid', label: 'Graph paper' },
  { id: 'lined', label: 'Notebook' },
  { id: 'cross', label: 'Crosshairs' },
  { id: 'iso', label: 'Isometric' },
  { id: 'plain', label: 'Plain paper' },
] as const
export type Background = (typeof BACKGROUNDS)[number]['id']

export type InkColor = 'ink' | 'blue' | 'orange' | 'red' | 'green'
const INK_VARS: Record<InkColor, string> = {
  ink: '--ink-primary',
  blue: '--marker-blue',
  orange: '--marker-orange',
  red: '--marker-red',
  green: '--marker-green',
}

type Stroke = { color: InkColor; points: [number, number][] }
type NoteColor = 'yellow' | 'orange' | 'blue'
type Note = { id: number; x: number; y: number; text: string; color: NoteColor; rot: number }

const NOTE_BG: Record<NoteColor, string> = {
  yellow: 'bg-s-yellow',
  orange: 'bg-s-orange',
  blue: 'bg-s-blue',
}
const NOTE_COLORS: NoteColor[] = ['yellow', 'orange', 'blue']

/** Canvas strokes are stored in document coordinates and redrawn on scroll. */
export function useWhiteboard(theme: string) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const strokes = useRef<Stroke[]>([])
  const current = useRef<Stroke | null>(null)
  const frame = useRef(0)
  const [strokeCount, setStrokeCount] = useState(0)

  const redraw = useCallback(() => {
    const c = canvasRef.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const dpr = window.devicePixelRatio || 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.translate(-window.scrollX, -window.scrollY)
    const css = getComputedStyle(document.documentElement)
    const all = current.current ? [...strokes.current, current.current] : strokes.current
    for (const s of all) {
      const pts = s.points
      if (!pts.length) continue
      ctx.strokeStyle = css.getPropertyValue(INK_VARS[s.color]).trim()
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(pts[0][0], pts[0][1])
      if (pts.length === 1) ctx.lineTo(pts[0][0] + 0.1, pts[0][1] + 0.1)
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2
        const my = (pts[i][1] + pts[i + 1][1]) / 2
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my)
      }
      if (pts.length > 1) ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1])
      ctx.stroke()
    }
  }, [])

  const schedule = useCallback(() => {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(redraw)
  }, [redraw])

  useEffect(() => {
    const resize = () => {
      const c = canvasRef.current
      if (!c) return
      const dpr = window.devicePixelRatio || 1
      c.width = window.innerWidth * dpr
      c.height = window.innerHeight * dpr
      redraw()
    }
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', schedule)
    }
  }, [redraw, schedule])

  // Theme swap changes resolved ink colours.
  useEffect(() => {
    schedule()
  }, [theme, schedule])

  return {
    canvasRef,
    strokeCount,
    begin(x: number, y: number, color: InkColor) {
      current.current = { color, points: [[x + window.scrollX, y + window.scrollY]] }
      schedule()
    },
    extend(x: number, y: number) {
      if (!current.current) return
      current.current.points.push([x + window.scrollX, y + window.scrollY])
      schedule()
    },
    end() {
      if (!current.current) return
      strokes.current.push(current.current)
      current.current = null
      setStrokeCount(strokes.current.length)
      schedule()
    },
    clear() {
      strokes.current = []
      current.current = null
      setStrokeCount(0)
      schedule()
    },
  }
}

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([])
  const nextId = useRef(1)
  const add = useCallback(() => {
    const id = nextId.current++
    const w = Math.min(200, window.innerWidth - 40)
    setNotes((n) => [
      ...n,
      {
        id,
        x: window.scrollX + window.innerWidth / 2 - w / 2 + (Math.random() - 0.5) * 120,
        y: window.scrollY + window.innerHeight / 2 - 90 + (Math.random() - 0.5) * 80,
        text: '',
        color: NOTE_COLORS[(id - 1) % NOTE_COLORS.length],
        rot: Math.round((Math.random() * 5 - 2) * 10) / 10,
      },
    ])
  }, [])
  const update = useCallback(
    (id: number, patch: Partial<Note>) =>
      setNotes((n) => n.map((note) => (note.id === id ? { ...note, ...patch } : note))),
    [],
  )
  const remove = useCallback((id: number) => setNotes((n) => n.filter((note) => note.id !== id)), [])
  return { notes, add, update, remove }
}

export function DrawingCanvas({
  board,
  tool,
  color,
}: {
  board: ReturnType<typeof useWhiteboard>
  tool: Tool
  color: InkColor
}) {
  const drawing = tool === 'draw'
  const last = useRef<{ x: number; y: number; t: number } | null>(null)
  const finish = () => {
    board.end()
    sound.stopSketch()
    last.current = null
  }
  return (
    <canvas
      ref={board.canvasRef}
      aria-label="Drawing layer"
      className={`fixed inset-0 z-40 h-full w-full ${drawing ? 'cursor-crosshair touch-none' : 'pointer-events-none'}`}
      onPointerDown={(e) => {
        if (!drawing) return
        e.currentTarget.setPointerCapture(e.pointerId)
        board.begin(e.clientX, e.clientY, color)
        sound.startSketch()
        last.current = { x: e.clientX, y: e.clientY, t: e.timeStamp }
      }}
      onPointerMove={(e) => {
        if (!drawing || !last.current) return
        board.extend(e.clientX, e.clientY)
        const l = last.current
        const dt = Math.max(1, e.timeStamp - l.t)
        sound.moveSketch(Math.hypot(e.clientX - l.x, e.clientY - l.y) / dt)
        last.current = { x: e.clientX, y: e.clientY, t: e.timeStamp }
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
    />
  )
}

export function NotesLayer({ api }: { api: ReturnType<typeof useNotes> }) {
  const drag = useRef<{ id: number; px: number; py: number; ox: number; oy: number } | null>(null)
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {api.notes.map((n) => (
        <div
          key={n.id}
          className={`sticky-note pointer-events-auto absolute w-[200px] ${NOTE_BG[n.color]}`}
          style={{ left: n.x, top: n.y, transform: `rotate(${n.rot}deg)` }}
        >
          <div
            className="flex cursor-grab touch-none items-center justify-between border-b-2 border-dashed border-paper-ink/25 px-2 py-1 active:cursor-grabbing"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              drag.current = { id: n.id, px: e.clientX, py: e.clientY, ox: n.x, oy: n.y }
              sound.tick()
            }}
            onPointerMove={(e) => {
              const d = drag.current
              if (!d || d.id !== n.id) return
              api.update(n.id, { x: d.ox + e.clientX - d.px, y: d.oy + e.clientY - d.py })
            }}
            onPointerUp={() => {
              if (drag.current) sound.tap()
              drag.current = null
            }}
          >
            <span className="flex items-center gap-1 font-mono text-[10px] tracking-wider">
              <GripHorizontal size={12} /> NOTE_{String(n.id).padStart(2, '0')}
            </span>
            <button
              aria-label="Remove note"
              className="rounded-sm p-0.5 hover:bg-paper-ink/10"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                sound.flip()
                api.remove(n.id)
              }}
            >
              <X size={14} />
            </button>
          </div>
          <textarea
            autoFocus
            value={n.text}
            onChange={(e) => api.update(n.id, { text: e.target.value })}
            placeholder="Leave a note for me..."
            className="block h-32 w-full resize-none bg-transparent px-3 py-2 font-hand text-2xl leading-6 text-paper-ink outline-none placeholder:text-paper-ink/40"
          />
        </div>
      ))}
    </div>
  )
}

const SWATCHES: InkColor[] = ['ink', 'blue', 'orange', 'red', 'green']

export function Dock({
  tool,
  setTool,
  color,
  setColor,
  onAddNote,
  onClear,
  canClear,
  bg,
  setBg,
}: {
  tool: Tool
  setTool: (t: Tool) => void
  color: InkColor
  setColor: (c: InkColor) => void
  onAddNote: () => void
  onClear: () => void
  canClear: boolean
  bg: Background
  setBg: (b: Background) => void
}) {
  const [bgOpen, setBgOpen] = useState(false)
  const bgRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!bgOpen) return
    const close = (e: PointerEvent) => {
      if (!bgRef.current?.contains(e.target as Node)) setBgOpen(false)
    }
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [bgOpen])
  const pick = (t: Tool) => {
    if (t !== tool) sound.tick()
    setTool(t)
  }
  const btn = (active: boolean) =>
    `group relative grid size-10 place-items-center rounded-full border-2 transition-colors ${
      active ? 'border-ink bg-ink text-canvas' : 'border-transparent text-ink hover:border-ink'
    }`
  const Tip = ({ label, k }: { label: string; k?: string }) => (
    <span className="pointer-events-none absolute -top-11 left-1/2 hidden -translate-x-1/2 whitespace-nowrap border-2 border-ink bg-surface px-2 py-1 font-mono text-[11px] text-ink group-hover:block">
      {label} {k && <span className="text-ink-2">({k})</span>}
    </span>
  )
  return (
    <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2">
      <div className="paper flex items-center gap-1 rounded-full px-2 py-1.5">
        <button aria-label="Select and drag" className={btn(tool === 'select')} onClick={() => pick('select')}>
          <MousePointer2 size={18} />
          <Tip label="Select / Drag" k="V" />
        </button>
        <button aria-label="Marker draw" className={btn(tool === 'draw')} onClick={() => pick('draw')}>
          <PenLine size={18} />
          <Tip label="Marker" k="P" />
        </button>
        <button aria-label="Add sticky note" className={btn(false)} onClick={onAddNote}>
          <StickyNote size={18} />
          <Tip label="Sticky note" k="N" />
        </button>
        <span className="mx-1 hidden h-6 w-0.5 bg-ink/20 sm:block" />
        <div className="hidden items-center gap-1.5 px-1 sm:flex">
          {SWATCHES.map((c) => (
            <button
              key={c}
              aria-label={`${c} ink`}
              onClick={() => {
                sound.tick()
                setColor(c)
                setTool('draw')
              }}
              className={`size-6 rounded-full border-2 border-ink transition-transform hover:scale-110 ${
                color === c ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface' : ''
              }`}
              style={{ background: `var(${INK_VARS[c]})` }}
            />
          ))}
        </div>
        <span className="mx-1 h-6 w-0.5 bg-ink/20" />
        <button
          aria-label="Clear ink"
          disabled={!canClear}
          className={`${btn(false)} disabled:opacity-30 disabled:hover:border-transparent`}
          onClick={() => {
            sound.erase()
            onClear()
          }}
        >
          <Eraser size={18} />
          <Tip label="Clear ink" />
        </button>
        <span className="mx-1 h-6 w-0.5 bg-ink/20" />
        <div ref={bgRef} className="relative">
          <button
            aria-label="Change background"
            aria-expanded={bgOpen}
            className={btn(bgOpen)}
            onClick={() => {
              sound.tick()
              setBgOpen((o) => !o)
            }}
          >
            <LayoutGrid size={18} />
            {!bgOpen && <Tip label="Background" k="B" />}
          </button>
          {bgOpen && (
            <div className="paper absolute right-[-10px] bottom-[calc(100%+16px)] w-[264px] p-3">
              <p className="mb-2.5 font-mono text-[10px] tracking-widest text-ink-2">BACKGROUND // PAPER STOCK</p>
              <div className="grid grid-cols-3 gap-2.5">
                {BACKGROUNDS.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      if (b.id !== bg) sound.flip()
                      setBg(b.id)
                    }}
                    aria-pressed={bg === b.id}
                    className="group/bg text-left"
                  >
                    <span
                      className={`pattern pat-${b.id} block h-14 w-full overflow-hidden border-2 border-ink transition-transform group-hover/bg:-translate-y-0.5 ${
                        bg === b.id ? 'shadow-[3px_3px_0_var(--marker-blue)] outline-2 outline-offset-2 outline-m-blue' : ''
                      }`}
                    />
                    <span className={`mt-1 block font-mono text-[10px] leading-tight ${bg === b.id ? 'font-bold text-m-blue' : 'text-ink-2'}`}>
                      {b.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
