import { useSyncExternalStore } from 'react'

/**
 * Procedural workshop sound effects built on the Web Audio API.
 * Everything is synthesised from filtered noise and oscillators,
 * so there are no audio files to load or license.
 */

const KEY = 'wb-sound'
let enabled = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) !== 'off' : true
const listeners = new Set<() => void>()

let ctx: AudioContext | null = null
let master: GainNode
let noise: AudioBuffer

function ac() {
  if (!enabled) return null
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.55
    master.connect(ctx.destination)
    // Slightly pinked noise sounds more like paper than pure white noise.
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const d = noise.getChannelData(0)
    let last = 0
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1
      last = (last + 0.04 * w) / 1.04
      d[i] = w * 0.6 + last * 3
    }
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function noiseSrc(c: AudioContext) {
  const s = c.createBufferSource()
  s.buffer = noise
  s.loop = true
  return s
}

function envelope(g: GainNode, t: number, attack: number, peak: number, decay: number) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
}

function burst(
  c: AudioContext,
  opts: { at?: number; type: BiquadFilterType; f0: number; f1?: number; q?: number; peak: number; attack?: number; decay: number },
) {
  const t = c.currentTime + (opts.at ?? 0)
  const s = noiseSrc(c)
  const f = c.createBiquadFilter()
  f.type = opts.type
  f.Q.value = opts.q ?? 0.8
  f.frequency.setValueAtTime(opts.f0, t)
  if (opts.f1) f.frequency.exponentialRampToValueAtTime(opts.f1, t + (opts.attack ?? 0.005) + opts.decay)
  const g = c.createGain()
  envelope(g, t, opts.attack ?? 0.005, opts.peak, opts.decay)
  s.connect(f).connect(g).connect(master)
  s.start(t, Math.random() * 1.5)
  s.stop(t + (opts.attack ?? 0.005) + opts.decay + 0.05)
}

function tone(c: AudioContext, opts: { at?: number; type?: OscillatorType; f0: number; f1: number; peak: number; decay: number }) {
  const t = c.currentTime + (opts.at ?? 0)
  const o = c.createOscillator()
  o.type = opts.type ?? 'sine'
  o.frequency.setValueAtTime(opts.f0, t)
  o.frequency.exponentialRampToValueAtTime(opts.f1, t + opts.decay)
  const g = c.createGain()
  envelope(g, t, 0.004, opts.peak, opts.decay)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + opts.decay + 0.05)
}

let sketch: { src: AudioBufferSourceNode; g: GainNode; bp: BiquadFilterNode } | null = null

export const sound = {
  /** Paper page flip: two quick descending swishes. */
  flip() {
    const c = ac()
    if (!c) return
    burst(c, { type: 'bandpass', f0: 3400, f1: 900, q: 0.9, peak: 0.55, attack: 0.01, decay: 0.11 })
    burst(c, { at: 0.055, type: 'bandpass', f0: 2400, f1: 600, q: 0.7, peak: 0.35, attack: 0.012, decay: 0.15 })
  },
  /** Big sheet being turned over: used for theme changes. */
  unroll() {
    const c = ac()
    if (!c) return
    burst(c, { type: 'bandpass', f0: 900, f1: 3800, q: 0.6, peak: 0.3, attack: 0.12, decay: 0.12 })
    burst(c, { at: 0.2, type: 'bandpass', f0: 3000, f1: 700, q: 0.8, peak: 0.5, attack: 0.01, decay: 0.2 })
    tone(c, { at: 0.22, f0: 160, f1: 70, peak: 0.25, decay: 0.12 })
  },
  /** Small toolbar click. */
  tick() {
    const c = ac()
    if (!c) return
    tone(c, { type: 'triangle', f0: 1900, f1: 1100, peak: 0.12, decay: 0.035 })
    burst(c, { type: 'highpass', f0: 4500, peak: 0.12, decay: 0.02 })
  },
  /** Paper set down on the desk. */
  tap() {
    const c = ac()
    if (!c) return
    tone(c, { f0: 240, f1: 110, peak: 0.22, decay: 0.07 })
    burst(c, { type: 'lowpass', f0: 900, peak: 0.25, decay: 0.05 })
  },
  /** Rubber stamp thunk. */
  stamp() {
    const c = ac()
    if (!c) return
    tone(c, { f0: 150, f1: 42, peak: 0.6, decay: 0.22 })
    burst(c, { type: 'lowpass', f0: 1400, f1: 300, peak: 0.45, decay: 0.09 })
  },
  /** Sticky note peeled off the pad. */
  peel() {
    const c = ac()
    if (!c) return
    burst(c, { type: 'highpass', f0: 700, f1: 5200, q: 1.4, peak: 0.28, attack: 0.09, decay: 0.12 })
    tone(c, { at: 0.24, f0: 260, f1: 120, peak: 0.15, decay: 0.06 })
  },
  /** Eraser scrubbing across the board. */
  erase() {
    const c = ac()
    if (!c) return
    for (let i = 0; i < 3; i++) {
      burst(c, { at: i * 0.11, type: 'bandpass', f0: 1300 + i * 200, f1: 800, q: 0.6, peak: 0.3, attack: 0.03, decay: 0.08 })
    }
  },
  /** Marker scratching: a continuous noise bed whose loudness follows pen speed. */
  startSketch() {
    const c = ac()
    if (!c || sketch) return
    const src = noiseSrc(c)
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 2600
    bp.Q.value = 1.1
    const hp = c.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 900
    const g = c.createGain()
    g.gain.value = 0
    src.connect(bp).connect(hp).connect(g).connect(master)
    src.start(0, Math.random() * 1.5)
    sketch = { src, g, bp }
  },
  moveSketch(speed: number) {
    if (!sketch || !ctx) return
    const now = ctx.currentTime
    const s = Math.min(speed, 3)
    sketch.g.gain.setTargetAtTime(Math.min(0.42, 0.04 + s * 0.14), now, 0.025)
    sketch.bp.frequency.setTargetAtTime(2000 + s * 900, now, 0.05)
  },
  stopSketch() {
    if (!sketch || !ctx) return
    const now = ctx.currentTime
    sketch.g.gain.setTargetAtTime(0, now, 0.03)
    sketch.src.stop(now + 0.25)
    sketch = null
  },
}

export function toggleSound() {
  enabled = !enabled
  localStorage.setItem(KEY, enabled ? 'on' : 'off')
  if (!enabled) sound.stopSketch()
  listeners.forEach((l) => l())
  if (enabled) sound.tick()
}

export function useSoundEnabled() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => enabled,
  )
}
