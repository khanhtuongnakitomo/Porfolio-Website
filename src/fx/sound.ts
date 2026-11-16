/**
 * Click sounds. Eight key presses (material/key-1..8.mp3). Every press on a button or link plays one of the
 * eight at random (never the same one twice in a row) and nudges pitch and volume slightly, so repeated
 * clicks never sound identical.
 */
import v1 from '../assets/sounds/key-1.mp3'
import v2 from '../assets/sounds/key-2.mp3'
import v3 from '../assets/sounds/key-3.mp3'
import v4 from '../assets/sounds/key-4.mp3'
import v5 from '../assets/sounds/key-5.mp3'
import v6 from '../assets/sounds/key-6.mp3'
import v7 from '../assets/sounds/key-7.mp3'
import v8 from '../assets/sounds/key-8.mp3'

export const VARIANTS = [v1, v2, v3, v4, v5, v6, v7, v8]
/** Base click volume (0 to 1). The key sounds peak about 5 dB below the old clicks, so this is raised to match. */
const VOLUME = 0.6
const rand = (a: number, b: number) => a + Math.random() * (b - a)

let ctx: AudioContext | null = null
const buffers: (AudioBuffer | null)[] = VARIANTS.map(() => null)
let last = -1
const KEY = 'sound'
let enabled = (() => {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
})()
const listeners = new Set<() => void>()

/** Turn click sounds on or off; the choice is remembered (localStorage). */
export function setSoundEnabled(on: boolean) {
  enabled = on
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* private mode: the choice lasts for this page view */
  }
  listeners.forEach((l) => l())
}
export const soundEnabled = () => enabled
export const subscribeSound = (cb: () => void) => (listeners.add(cb), () => void listeners.delete(cb))

function audioContext() {
  if (ctx) return ctx
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  // Decode all variants once, in the background.
  VARIANTS.forEach((url, i) =>
    fetch(url)
      .then((r) => r.arrayBuffer())
      .then((b) => ctx!.decodeAudioData(b))
      .then((buf) => (buffers[i] = buf))
      .catch(() => {}),
  )
  return ctx
}

/** Play one variant: `index` to choose, otherwise a random one that differs from the last. */
export function playClick(index?: number) {
  if (!enabled) return
  let i = index ?? Math.floor(Math.random() * VARIANTS.length)
  if (index == null && i === last) i = (i + 1 + Math.floor(Math.random() * (VARIANTS.length - 1))) % VARIANTS.length
  last = i
  const ac = audioContext()
  const buf = buffers[i]
  if (ac && buf) {
    if (ac.state === 'suspended') void ac.resume()
    const src = ac.createBufferSource()
    src.buffer = buf
    src.playbackRate.value = index == null ? rand(0.96, 1.04) : 1
    const gain = ac.createGain()
    gain.gain.value = index == null ? rand(VOLUME * 0.85, VOLUME) : VOLUME
    src.connect(gain).connect(ac.destination)
    src.start()
    return
  }
  // First click (buffers still decoding) or no Web Audio: plain <audio>.
  const a = new Audio(VARIANTS[i])
  a.volume = VOLUME
  void a.play().catch(() => {})
}

const CLICKABLE = 'a[href], button, [role="button"], input[type="submit"], input[type="button"], summary, label[for]'

/** Every press on a link or button makes the sound (pointer on press, keyboard on activation). */
export function initClickSounds() {
  audioContext()
  const skip = (t: EventTarget | null) => !(t instanceof Element) || t.closest('[data-dev-ui]') || !t.closest(CLICKABLE)
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || skip(e.target)) return
    playClick()
  })
  // Keyboard activation (Enter / Space) fires a click with detail 0.
  document.addEventListener('click', (e) => {
    if (e.detail !== 0 || skip(e.target)) return
    playClick()
  })
}

/**
 * Radio dial tick: a very short burst of filtered noise, like the detent of a tuning knob. Made in code
 * (no file). `pitch` shifts the filter, so a small knob ticks a little higher than a big one.
 */
export function playTick(pitch = 1) {
  if (!enabled) return
  const ac = audioContext()
  if (!ac) return
  if (ac.state === 'suspended') void ac.resume()
  const length = Math.floor(ac.sampleRate * 0.018)
  const buffer = ac.createBuffer(1, length, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 4)
  const src = ac.createBufferSource()
  src.buffer = buffer
  const band = ac.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 2400 * pitch * (0.94 + Math.random() * 0.12)
  band.Q.value = 1.4
  const gain = ac.createGain()
  gain.gain.value = 0.55
  src.connect(band).connect(gain).connect(ac.destination)
  src.start()
}
