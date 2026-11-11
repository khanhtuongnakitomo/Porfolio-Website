import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useTool } from '../tool-context'
import { sound } from '../sound'

/** Lets any element be nudged around the whiteboard while the Select tool is active. */
export function Draggable({
  children,
  className = '',
  style,
  rotate = 0,
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
  rotate?: number
}) {
  const { tool } = useTool()
  const [off, setOff] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const start = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null)

  return (
    <div
      className={`${className} ${tool === 'select' ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''} touch-none select-none`}
      style={{
        ...style,
        transform: `translate(${off.x}px, ${off.y}px) rotate(${rotate}deg) ${dragging ? 'scale(1.03)' : ''}`,
        transition: dragging ? 'none' : 'transform 0.2s ease',
        zIndex: dragging ? 35 : style?.zIndex,
      }}
      onPointerDown={(e) => {
        if (tool !== 'select') return
        e.currentTarget.setPointerCapture(e.pointerId)
        start.current = { px: e.clientX, py: e.clientY, ox: off.x, oy: off.y }
        setDragging(true)
        sound.tick()
      }}
      onPointerMove={(e) => {
        const s = start.current
        if (!s) return
        setOff({ x: s.ox + e.clientX - s.px, y: s.oy + e.clientY - s.py })
      }}
      onPointerUp={() => {
        if (start.current) sound.tap()
        start.current = null
        setDragging(false)
      }}
      onPointerCancel={() => {
        start.current = null
        setDragging(false)
      }}
    >
      {children}
    </div>
  )
}
