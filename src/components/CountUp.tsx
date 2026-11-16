import { useEffect, useRef, useState } from 'react'

/**
 * A number that counts up from zero the first time it scrolls into view (ease-out, about 1.6s), keeping the
 * same number of decimals as the target. Screen readers and reduced-motion visitors get the final value.
 */
export function CountUp({ to, decimals = 0, duration = 1600, delay = 0 }: { to: number; decimals?: number; duration?: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [value, setValue] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setValue(to)
      return
    }
    let raf = 0
    let timer = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        timer = window.setTimeout(() => {
          const start = performance.now()
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration)
            setValue(to * (1 - Math.pow(1 - t, 3)))
            if (t < 1) raf = requestAnimationFrame(tick)
          }
          raf = requestAnimationFrame(tick)
        }, delay)
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(timer)
      cancelAnimationFrame(raf)
    }
  }, [to, duration, delay])

  return (
    <span ref={ref}>
      <span aria-hidden>{value.toFixed(decimals)}</span>
      <span className="sr-only">{to.toFixed(decimals)}</span>
    </span>
  )
}
