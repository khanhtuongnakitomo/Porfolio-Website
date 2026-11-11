// Generates a FigCraft script that maps the portfolio site (tokens, components, screens) into a .figcraft file.
// Usage: node design/figcraft-map.mjs design/portfolio-map.json <folder with SpaceGrotesk.ttf, Caveat.ttf, JetBrainsMono.ttf>
//        figcraft-cli run design/portfolio-map.json --out design/portfolio-map.figcraft
import { writeFileSync } from 'node:fs'
import { PROJECTS, LOG, PROFILE, SKILLS, SOFT_SKILLS, AWARDS, CERTIFICATES, SIDE_PROJECTS, JOURNEY } from '../src/data.ts'

const OUT = process.argv[2] || 'portfolio-map.json'
const FONTDIR = (process.argv[3] || '').replaceAll('\\', '/')

/* ------------------------------------------------------------------ engine helpers */
const script = []
let C = null // current batch
let k = 0
const layoutSet = new Set()
const ref = (a) => ({ $ref: a })
function batch(fn) {
  C = []
  layoutSet.clear()
  fn()
  script.push({ command: 'command.batch', params: { commands: C } })
  C = null
}
function mk(type, parent, o = {}) {
  const as = 'n' + k++
  const { x, y, w, h, text, name, path, abs, ...props } = o
  if (props.fill !== undefined) delete props.fills
  const params = { type, select: false }
  if (parent) params.parent = ref(parent)
  if (x != null) params.x = x
  if (y != null) params.y = y
  if (w != null) params.width = w
  if (h != null) params.height = h
  if (text != null) params.text = text
  if (name) params.name = name
  if (path) params.path = path
  if (abs && layoutSet.has(parent)) props.absolute = true
  params.props = props
  if (props.layout) layoutSet.add(as)
  C.push({ command: 'node.create', as, params })
  return as
}
const set = (as, props) => C.push({ command: 'node.set', params: { ids: [ref(as)], ...props } })
const cmd = (command, params) => C.push({ command, params })
const fr = (parent, name, o = {}) => mk('frame', parent, { name, fills: [], clip: false, ...o })
const tx = (parent, s, font, o = {}) => mk('text', parent, { text: s, name: s.slice(0, 40), ...font, ...o })
const rect = (parent, o) => mk('rectangle', parent, o)
const ell = (parent, o) => mk('ellipse', parent, o)
const spacer = (parent, h) => fr(parent, 'spacer', { w: 1, h })
const vec = (parent, path, o) => mk('vector', parent, { path, fills: [], ...o })

/* ------------------------------------------------------------------ design tokens */
const V = (n) => ({ $var: n })
const INK = V('ink-primary'), INK2 = V('ink-secondary'), SURF = V('surface-card'), CANVAS = V('canvas-bg')
const BLUE = V('marker/blue'), ORANGE = V('marker/orange'), RED = V('marker/red'), GREEN = V('marker/green')
const SY = V('sticky/yellow'), SO = V('sticky/orange'), SB = V('sticky/blue')
const STICKY = { yellow: SY, orange: SO, blue: SB }
const PINS = { red: '#E11D48', blue: '#2563EB', green: '#16A34A', yellow: '#EAB308', orange: '#EA580C', black: '#3F3F46' }

const SG = 'Space Grotesk', CV = 'Caveat', JB = 'JetBrains Mono'
const D = (s, st = 'Bold', ls = '-3%', lh) => ({ fontFamily: SG, fontStyle: st, fontSize: s, letterSpacing: ls, ...(lh ? { lineHeight: lh } : {}) })
const Mo = (s, st = 'Regular', ls = '10%') => ({ fontFamily: JB, fontStyle: st, fontSize: s, letterSpacing: ls })
const hand = (ctx, s) => (ctx.dig ? { fontFamily: JB, fontStyle: 'Regular', fontSize: Math.max(10, Math.round(s * 0.62)), letterSpacing: '2%' } : { fontFamily: CV, fontStyle: 'Regular', fontSize: s })
const hs = (ctx, s) => (ctx.dig ? '// ' + s : s)
const rot = (ctx, css) => (ctx.dig ? 0 : -css) // CSS clockwise → FigCraft counter-clockwise
const sh = (x, y, c = '#18181B') => ({ type: 'dropShadow', color: c, offset: [x, y], radius: 0, spread: 0 })
const glow = (c = '#38BDF812', r = 32) => ({ type: 'dropShadow', color: c, offset: [0, 0], radius: r, spread: 0 })
const LINE = (ctx) => (ctx.dig ? '#E0F2FE26' : '#18181B26')

function paperProps(ctx, { fill = SURF, s = 4, sw = 2 } = {}) {
  if (ctx.dig) return { fill: SURF, stroke: '#7DD3FC66', strokeWeight: 1, strokeAlign: 'inside', cornerRadius: 2, effects: [glow()] }
  return { fill, stroke: INK, strokeWeight: sw, strokeAlign: 'inside', effects: s ? [sh(s, s)] : [] }
}
/** HUD corner brackets (digital only). Create while the frame is w × h; they follow resizes. */
function brackets(ctx, p, w, h) {
  if (!ctx.dig) return
  const c = '#7DD3FC'
  const L = { horizontal: 'left', vertical: 'top' }
  const b = (x, y, ww, hh, cons) => rect(p, { name: 'hud bracket', x, y, w: ww, h: hh, fill: c, abs: true, constraints: cons })
  b(-1, -1, 14, 2, L); b(-1, -1, 2, 14, L)
  b(w - 13, -1, 14, 2, { horizontal: 'right', vertical: 'top' }); b(w - 1, -1, 2, 14, { horizontal: 'right', vertical: 'top' })
  b(-1, h - 1, 14, 2, { horizontal: 'left', vertical: 'bottom' }); b(-1, h - 13, 2, 14, { horizontal: 'left', vertical: 'bottom' })
  b(w - 13, h - 1, 14, 2, { horizontal: 'right', vertical: 'bottom' }); b(w - 1, h - 13, 2, 14, { horizontal: 'right', vertical: 'bottom' })
}
function pin(ctx, p, color, size, x, y, cons) {
  const o = { abs: true, constraints: cons }
  if (ctx.dig) {
    rect(p, { name: 'node (pin)', x, y, w: size, h: size, cornerRadius: 2, fill: '#0B253C', stroke: '#7DD3FC', strokeWeight: 1, effects: [glow('#7DD3FCB3', 8)], ...o })
    rect(p, { name: 'node core', x: x + size * 0.3, y: y + size * 0.3, w: size * 0.4, h: size * 0.4, fill: '#7DD3FC', ...o })
    return
  }
  ell(p, { name: `push pin ${color}`, x, y, w: size, h: size, fill: PINS[color], stroke: '#18181B', strokeWeight: 1.5, effects: [sh(2, 3, '#18181B59')], ...o })
  ell(p, { name: 'pin shine', x: x + size * 0.22, y: y + size * 0.18, w: size * 0.26, h: size * 0.26, fill: '#FFFFFFBF', ...o })
}
const TAPE = { masking: '#F0E2B4D1', duct: '#B4B9C0', 'washi-red': '#F06A87C8', 'washi-blue': '#4F7FEFB0', 'washi-green': '#5CBF7EC0' }
function tape(ctx, p, variant, x, y, cssRot = 0, w = 96, cons) {
  if (ctx.dig) return
  rect(p, { name: `tape ${variant}`, x, y, w, h: 26, fill: TAPE[variant], rotation: -cssRot, abs: true, constraints: cons })
}
function chip(ctx, p, label, cssRot) {
  const f = fr(p, 'tape label', { layout: 'horizontal', padding: [4, 12, 4, 12], sizingH: 'hug', sizingV: 'hug', fill: ctx.dig ? '#7DD3FC14' : '#F0E2B4D1', ...(ctx.dig ? { stroke: '#7DD3FC73', strokeWeight: 1 } : {}), rotation: rot(ctx, cssRot) })
  tx(f, label, { ...Mo(12), fill: ctx.dig ? INK2 : '#3F3F46' })
  return f
}
function btn(ctx, p, label, kind = 'secondary', hint) {
  const fill = kind === 'primary' ? BLUE : kind === 'sticky' ? SY : SURF
  const color = kind === 'primary' ? '#FFFFFF' : kind === 'sticky' ? '#18181B' : INK
  const f = fr(p, `button ${kind}`, {
    layout: 'horizontal', gap: 8, crossAlign: 'center', padding: [12, 20, 12, 20], sizingH: 'hug', sizingV: 'hug', fill,
    ...(ctx.dig ? { stroke: INK2, strokeWeight: 1, strokeAlign: 'inside', cornerRadius: 2 } : { stroke: INK, strokeWeight: 2, strokeAlign: 'inside', effects: [sh(3, 3)] }),
  })
  tx(f, ctx.dig ? label.toUpperCase() : label, { ...(ctx.dig ? Mo(13, 'Bold', '6%') : D(15, 'Bold', '0%')), fill: color })
  if (hint) tx(f, hint, { ...Mo(12), fill: color, opacity: 0.6 })
  return f
}
function tag(ctx, p, label, tone) {
  const c = tone === 'blue' ? BLUE : tone === 'green' ? GREEN : INK
  const f = fr(p, 'tag', { layout: 'horizontal', padding: [2, 8, 2, 8], sizingH: 'hug', sizingV: 'hug', stroke: c, strokeWeight: 2, strokeAlign: 'inside' })
  tx(f, label, { ...Mo(11, 'Medium', '5%'), fill: c })
  return f
}
function photo(ctx, p, w, h, o = {}) {
  const f = fr(p, 'photo placeholder', { w, h, fill: ctx.dig ? '#0B2A45' : '#ECE7DE', clip: true, ...o })
  const line = ctx.dig ? '#7DD3FC' : '#71717A', body = ctx.dig ? '#7DD3FC1A' : '#D9D3C7'
  const hw = w * 0.34
  ell(f, { name: 'head', x: (w - hw) / 2, y: h * 0.22, w: hw, h: hw, fill: body, stroke: line, strokeWeight: 2 })
  ell(f, { name: 'shoulders', x: w * 0.16, y: h * 0.62, w: w * 0.68, h: h * 0.7, fill: body, stroke: line, strokeWeight: 2 })
  return f
}
function ruled(p, { w, n, step, start = 0, color, vertical = false, len }) {
  for (let i = 0; i < n; i++) {
    const at = start + i * step
    rect(p, vertical ? { name: 'rule', x: at, y: 0, w: 1, h: len, fill: color, abs: true } : { name: 'rule', x: 0, y: at, w, h: 1, fill: color, abs: true })
  }
}
/** A clipped layer that stretches with its parent, so ruled lines stay inside while pins/clips can overhang. */
const rulesBox = (p, w, h) => fr(p, 'ruled lines', { x: 0, y: 0, w, h, clip: true, abs: true, constraints: { horizontal: 'leftRight', vertical: 'topBottom' } })
const hash = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0)
const BRUSH = ['#EA580C52', '#2563EB38', '#FACC158C', '#16A34A38', '#E11D4833']

function sectionLabel(ctx, p, id, title, note) {
  const row = fr(p, `SectionLabel [${id}]`, { layout: 'horizontal', gap: 24, crossAlign: 'max', sizingH: 'fill', sizingV: 'hug' })
  const left = fr(row, 'title', { layout: 'vertical', gap: 8, sizingH: 'hug', sizingV: 'hug' })
  chip(ctx, left, `[${id}]`, -2)
  const hw = fr(left, 'heading', { w: 100, h: 100, layout: 'horizontal' })
  if (!ctx.dig) rect(hw, { name: 'brush stroke', x: -16, y: 42, w: 140, h: 62, cornerRadius: 24, fill: BRUSH[hash(id) % 5], abs: true, constraints: { horizontal: 'leftRight', vertical: 'scale' } })
  else rect(hw, { name: 'glow bar', x: 0, y: 106, w: 64, h: 3, fill: INK2, effects: [glow('#7DD3FC', 12)], abs: true, constraints: { horizontal: 'left', vertical: 'bottom' } })
  tx(hw, title, { ...D(48, 'Bold', '-3%', '110%'), fill: INK })
  set(hw, { sizingH: 'hug', sizingV: 'hug' })
  if (note) tx(row, hs(ctx, note), { ...hand(ctx, 24), fill: RED, rotation: rot(ctx, -2) })
  spacer(p, 48)
}
function explore(ctx, p, shown, total, label) {
  spacer(p, 48)
  const bar = fr(p, 'Explore bar', { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'center', sizingH: 'fill', sizingV: 'hug', padding: [24, 0, 0, 0], stroke: LINE(ctx), strokeTopWeight: 2, strokeRightWeight: 0, strokeBottomWeight: 0, strokeLeftWeight: 0 })
  tx(bar, `SHOWING ${shown} OF ${total}`, { ...Mo(12), fill: INK2 })
  btn(ctx, bar, `Explore all ${label} →`)
}
const section = (p, name, pt, pb, extra = {}) => fr(p, name, { w: 1152, layout: 'vertical', padding: [pt, 20, pb, 20], sizingH: 'fixed', sizingV: 'hug', ...extra })

/* ------------------------------------------------------------------ decor */
function coffee(ctx, p, x, y, s) {
  if (ctx.dig) return
  ell(p, { name: 'coffee ring', x, y, w: s, h: s, stroke: '#784A1E33', strokeWeight: 7, fills: [], abs: true })
}
const STAR = 'M50 10 L60 40 L92 40 L66 58 L76 90 L50 70 L24 90 L34 58 L8 40 L40 40 Z'
const BOLT = 'M58 6 L26 54 L50 54 L40 94 L76 40 L52 40 Z'
const SPIRAL = 'M50 50 C54 46 60 50 58 56 C56 64 44 64 42 56 C39 44 52 38 62 44 C76 52 70 72 54 72 C36 72 28 50 40 38 C54 24 80 32 80 54'
const BULB_D = 'M50 14 C30 14 20 30 20 44 C20 58 32 64 36 74 L64 74 C68 64 80 58 80 44 C80 30 70 14 50 14 Z M38 82 L62 82 M42 90 L58 90'
function doodle(ctx, p, d, x, y, s, color = '#52525B73', r = 0) {
  if (ctx.dig) return
  vec(p, d, { name: 'doodle', x: x + (s * 8) / 100, y: y + (s * 6) / 100, w: s * 0.84, stroke: color, strokeWeight: 3, strokeCap: 'round', strokeJoin: 'round', rotation: -r, abs: true })
}
function splatter(ctx, p, x, y, s, color) {
  if (ctx.dig) return
  const c = color + '73'
  ell(p, { name: 'splatter', x: x + s * 0.3, y: y + s * 0.3, w: s * 0.4, h: s * 0.38, fill: c, abs: true })
  ;[[0.78, 0.25, 0.1], [0.18, 0.7, 0.08], [0.75, 0.72, 0.06], [0.15, 0.28, 0.05]].forEach(([a, b, r]) => ell(p, { name: 'drop', x: x + s * a, y: y + s * b, w: s * r, h: s * r, fill: c, abs: true }))
}
function pencil(ctx, p, x, y, w, cssRot) {
  if (ctx.dig) return
  const g = fr(p, 'HB pencil', { x, y, w, h: 24, rotation: -cssRot, abs: true })
  const s = w / 240
  rect(g, { x: 1 * s, y: 2, w: 20 * s, h: 20, cornerRadius: 4, fill: '#F9A8D4', stroke: '#18181B', strokeWeight: 1.5 })
  rect(g, { x: 19 * s, y: 2, w: 16 * s, h: 20, fill: '#C4C7CC', stroke: '#18181B', strokeWeight: 1.5 })
  rect(g, { x: 35 * s, y: 2, w: 166 * s, h: 20, fill: '#FACC15', stroke: '#18181B', strokeWeight: 1.5 })
  vec(g, `M0 0 L${31 * s} 10 L0 20 Z`, { x: 201 * s, y: 2, fill: '#F5DEB3', stroke: '#18181B', strokeWeight: 1.5 })
  tx(g, 'HB · WORKSHOP', { ...Mo(8, 'Bold', '0%'), fill: '#713F12', x: 60 * s, y: 6 })
}
function circuit(ctx, p, x, y, w, h, flip = false) {
  if (!ctx.dig) return
  const g = fr(p, 'circuit trace', { x, y, w, h, abs: true })
  const sx = w / 200, sy = h / 300
  const X = (v) => (flip ? 200 - v : v) * sx
  ;['M0 40 H60 L90 70 V140 L120 170 H200', 'M0 90 H40 L70 120 V220 L100 250 H160', 'M0 160 H24 L48 184 V300', 'M200 60 H150 L130 80 V120'].forEach((d) => {
    const pts = d.match(/[A-Z][^A-Z]*/g)
    let cx = 0, cy = 0, out = ''
    for (const s of pts) {
      const c = s[0], n = s.slice(1).trim().split(/\s+/).map(Number)
      if (c === 'M' || c === 'L') { cx = n[0]; cy = n[1] } else if (c === 'H') cx = n[0]; else if (c === 'V') cy = n[0]
      out += `${out ? 'L' : 'M'}${X(cx).toFixed(1)} ${(cy * sy).toFixed(1)} `
    }
    vec(g, out, { x: 0, y: 0, stroke: '#7DD3FC73', strokeWeight: 1.5 })
  })
  ;[[60, 40], [90, 140], [200, 170], [40, 90], [70, 220], [160, 250], [24, 160], [130, 120]].forEach(([a, b]) =>
    ell(g, { name: 'solder', x: X(a) - 4, y: b * sy - 4, w: 8, h: 8, fill: '#0B253C', stroke: '#7DD3FC', strokeWeight: 1.5 }))
}
function chipProp(ctx, p, x, y, label) {
  if (!ctx.dig) return
  const g = fr(p, 'chip ' + label, { x, y, w: 96, h: 96, abs: true })
  for (let i = 0; i < 4; i++) {
    rect(g, { x: 18 + i * 18, y: -8, w: 2, h: 8, fill: '#7DD3FC99' }); rect(g, { x: 18 + i * 18, y: 96, w: 2, h: 8, fill: '#7DD3FC99' })
    rect(g, { x: -8, y: 18 + i * 18, w: 8, h: 2, fill: '#7DD3FC99' }); rect(g, { x: 96, y: 18 + i * 18, w: 8, h: 2, fill: '#7DD3FC99' })
  }
  const b = fr(g, 'die', { x: 0, y: 0, w: 96, h: 96, fill: '#06182A', stroke: '#7DD3FCB3', strokeWeight: 1, layout: 'horizontal', mainAlign: 'center', crossAlign: 'center', effects: [glow('#38BDF840', 18)] })
  tx(b, label, { ...Mo(10), fill: INK2 })
}
function neon(ctx, p, text, color, o = {}) {
  if (!ctx.dig) return
  const f = fr(p, 'neon sign', { layout: 'horizontal', padding: [10, 24, 10, 24], sizingH: 'hug', sizingV: 'hug', cornerRadius: 16, fill: '#06182ACC', stroke: color, strokeWeight: 2, effects: [glow(color, 6), glow(color + '66', 22)], ...o })
  tx(f, text, { fontFamily: CV, fontStyle: 'Regular', fontSize: 36, fill: '#FFFFFF', effects: [glow(color, 10)] })
  return f
}
function oscilloscope(ctx, p, x, y, w) {
  if (!ctx.dig) return
  const f = fr(p, 'oscilloscope', { x, y, w, h: 84, fill: '#06182ACC', stroke: '#7DD3FC66', strokeWeight: 1, abs: true })
  tx(f, 'SIGNAL // CH1', { ...Mo(9), fill: INK2, x: 12, y: 10 })
  tx(f, '60Hz', { ...Mo(9), fill: INK2, x: w - 40, y: 10 })
  const sx = (w - 24) / 160
  let d = 'M0 25'
  for (let i = 0; i < 8; i++) d += ` C${(i * 20 + 7) * sx} ${i % 2 ? 45 : 5} ${(i * 20 + 13) * sx} ${i % 2 ? 45 : 5} ${(i + 1) * 20 * sx} 25`
  vec(f, d, { x: 12, y: 30, stroke: '#7DD3FC', strokeWeight: 1.8, effects: [glow('#7DD3FC', 3)] })
}
function tablet(ctx, p, x, y, w) {
  if (!ctx.dig) return
  const f = fr(p, 'tablet dashboard', { x, y, w, h: 200, cornerRadius: 22, fill: '#04121F', stroke: '#7DD3FC99', strokeWeight: 1, abs: true, effects: [glow('#38BDF82E', 40)] })
  const s = fr(f, 'screen', { x: 10, y: 10, w: w - 20, h: 172, cornerRadius: 14, fill: '#082036', stroke: '#7DD3FC4D', strokeWeight: 1 })
  tx(s, 'BUILD // 2025.06', { ...Mo(9), fill: INK2, x: 14, y: 12 })
  tx(s, '● PASS', { ...Mo(9), fill: GREEN, x: w - 74, y: 12 })
  ;[38, 62, 45, 80, 56, 92, 70].forEach((hh, i) => rect(s, { x: 14 + i * ((w - 48) / 7), y: 40 + 64 - hh * 0.64, w: (w - 48) / 7 - 5, h: hh * 0.64, fill: '#7DD3FCB3', opacity: 0.45 + i * 0.08 }))
  ;[['P95', '140ms'], ['UPTIME', '99.98'], ['TESTS', '1,240']].forEach(([a, b], i) => {
    const c = fr(s, a, { x: 14 + i * ((w - 34) / 3), y: 116, w: (w - 48) / 3, h: 40, stroke: '#7DD3FC40', strokeWeight: 1, layout: 'vertical', crossAlign: 'center', mainAlign: 'center' })
    tx(c, a, { ...Mo(8), fill: INK2, opacity: 0.6 }); tx(c, b, { ...Mo(11), fill: INK })
  })
}

/* ------------------------------------------------------------------ header / chrome */
const NAV = [
  { label: 'About', to: '/', kind: 'sticky', pin: 'red', rot: -3 },
  { label: 'Projects', to: '/projects', kind: 'folder', pin: 'green', rot: 2 },
  { label: 'Skills', to: '/skills', kind: 'graph', pin: 'orange', rot: -1.5 },
  { label: 'Credentials', to: '/credentials', kind: 'tag', pin: 'black', rot: 2 },
  { label: 'Contact', to: '#contact', kind: 'envelope', pin: 'red', rot: -2.5 },
]
function navNote(p, n, active) {
  const ctx = { dig: false }
  const st = {
    sticky: { fill: '#FEF08A', stroke: '#18181B', strokeWeight: 2 },
    folder: { fill: '#ECD29E', stroke: '#18181B', strokeWeight: 2, cornerRadius: [8, 8, 0, 0] },
    graph: { fill: '#DBEAFE', stroke: '#18181B', strokeWeight: 2 },
    tag: { fill: '#CFA877', padding: [0, 14, 0, 26] },
    envelope: { fill: '#FFFFFF', stroke: '#18181B', strokeWeight: 2 },
  }[n.kind]
  const f = fr(p, `nav note · ${n.label} (${n.kind})`, { w: 100, h: 40, layout: 'horizontal', crossAlign: 'center', padding: [0, 14, 0, 14], strokeAlign: 'inside', effects: [sh(2, 3, '#18181B73')], rotation: active ? 0 : -n.rot, ...st })
  pin(ctx, f, n.pin, 13, 43.5, -6, { horizontal: 'center', vertical: 'top' })
  if (n.kind === 'tag') ell(f, { name: 'tag hole', x: 10, y: 16, w: 8, h: 8, fill: '#C99D6C', stroke: '#18181B', strokeWeight: 2, abs: true })
  if (n.kind === 'envelope') vec(f, 'M0 0 L50 22 L100 0', { name: 'envelope flap', x: 0, y: 0, w: 100, h: 22, stroke: '#A1A1AA', strokeWeight: 1.5, abs: true, constraints: { horizontal: 'leftRight', vertical: 'top' } })
  if (active) ell(f, { name: 'active · hand circle', x: -12, y: -10, w: 124, h: 60, fills: [], stroke: RED, strokeWeight: 2.5, abs: true, constraints: { horizontal: 'leftRight', vertical: 'topBottom' } })
  const font = n.kind === 'sticky' || n.kind === 'envelope' ? { fontFamily: CV, fontStyle: 'Regular', fontSize: 22 } : { ...Mo(12, n.kind === 'graph' ? 'Regular' : 'Bold', '5%') }
  tx(f, n.kind === 'sticky' || n.kind === 'envelope' ? n.label : n.label.toUpperCase(), { ...font, fill: '#18181B' })
  set(f, { sizingH: 'hug' })
  return f
}
function modePicker(p, mode, look) {
  const f = fr(p, 'mode picker', { layout: 'horizontal', sizingH: 'hug', sizingV: 'hug', stroke: look === 'card' ? '#18181B' : '#7DD3FC99', strokeWeight: look === 'card' ? 2 : 1, strokeAlign: 'inside' })
  if (look !== 'card') set(f, { stroke: look === 'hybrid' ? '#52525B99' : '#7DD3FC99' })
  ;[['paper', 'P', 'PAPER'], ['hybrid', 'H', 'HYBRID'], ['blueprint', 'D', 'DIGITAL']].forEach(([id, l, long], i) => {
    const on = id === mode
    if (look === 'card') {
      const c = fr(f, `mode · ${long}`, { w: 28, h: 22, layout: 'horizontal', mainAlign: 'center', crossAlign: 'center', fill: on ? '#18181B' : '#FFFFFF00', ...(i ? { stroke: '#18181B', strokeWeight: 2, strokeLeftWeight: 2, strokeTopWeight: 0, strokeRightWeight: 0, strokeBottomWeight: 0 } : {}) })
      tx(c, l, { ...Mo(10, 'Bold', '0%'), fill: on ? '#FFFFFF' : '#18181B' })
    } else {
      const c = fr(f, `mode · ${long}`, { h: 32, layout: 'horizontal', crossAlign: 'center', padding: [0, 10, 0, 10], sizingH: 'hug', fill: on ? '#7DD3FC33' : '#00000000' })
      tx(c, long, { ...Mo(10, 'Regular', '10%'), fill: on ? INK : INK2 })
    }
  })
  return f
}
function header(screen, mode, path) {
  if (mode === 'paper') {
    const h = fr(screen, 'Header · cork board', { w: 1440, h: 91, fill: V('desk/cork') })
    for (let i = 0; i < 260; i++) ell(h, { name: 'cork speckle', x: (i * 97.3) % 1440, y: (i * 37.7) % 80, w: 2.4, h: 2.4, fill: i % 2 ? V('desk/cork-dark') : V('desk/cork-light') })
    rect(h, { name: 'wood frame', x: 0, y: 82, w: 1440, h: 6, fill: V('desk/frame') })
    rect(h, { name: 'ink edge', x: 0, y: 88, w: 1440, h: 3, fill: INK })
    const logo = fr(h, 'logo · mini polaroid', { x: 160, y: 16, w: 46, h: 54, fill: '#FFFFFF', stroke: '#18181B', strokeWeight: 2, effects: [sh(2, 3, '#18181B73')], rotation: 3 })
    photo({ dig: false }, logo, 36, 36, { x: 3, y: 3, stroke: '#18181B', strokeWeight: 1 })
    pin({ dig: false }, logo, 'blue', 12, 15, -6)
    const nav = fr(h, 'Nav · pinned notes', { x: 240, y: 18, w: 820, h: 50, layout: 'horizontal', gap: 14, mainAlign: 'center', crossAlign: 'center' })
    NAV.forEach((n) => navNote(nav, n, n.to === path))
    const card = fr(h, 'Control card (sound + mode)', { x: 1084, y: 18, w: 100, h: 50, layout: 'horizontal', gap: 12, crossAlign: 'center', padding: [10, 12, 8, 12], fill: '#FFFFFF', stroke: '#18181B', strokeWeight: 2, strokeAlign: 'inside', effects: [sh(2, 3, '#18181B73')] })
    pin({ dig: false }, card, 'black', 12, 44, -6, { horizontal: 'center', vertical: 'top' })
    const s = fr(card, 'sound', { layout: 'vertical', gap: 3, crossAlign: 'center', sizingH: 'hug', sizingV: 'hug' })
    const sw = fr(s, 'switch', { layout: 'horizontal', gap: 5, crossAlign: 'center', sizingH: 'hug', sizingV: 'hug' })
    tx(sw, 'OFF', { ...Mo(8, 'Bold', '0%'), fill: '#18181B', opacity: 0.35 })
    const pill = fr(sw, 'switch track (on)', { w: 34, h: 18, cornerRadius: 9, fill: '#2563EB', stroke: '#18181B', strokeWeight: 2, strokeAlign: 'inside' })
    ell(pill, { name: 'knob', x: 18, y: 3, w: 12, h: 12, fill: '#FFFFFF', stroke: '#18181B', strokeWeight: 2 })
    tx(sw, 'ON', { ...Mo(8, 'Bold', '0%'), fill: '#18181B' })
    tx(s, 'SOUND', { ...Mo(8, 'Regular', '20%'), fill: '#52525B' })
    rect(card, { name: 'divider', w: 2, h: 28, fill: '#18181B26' })
    const m = fr(card, 'mode', { layout: 'vertical', gap: 3, crossAlign: 'center', sizingH: 'hug', sizingV: 'hug' })
    modePicker(m, 'paper', 'card')
    tx(m, 'MODE · PAPER', { ...Mo(8, 'Regular', '20%'), fill: '#52525B' })
    set(card, { sizingH: 'hug' })
    return
  }
  const hybrid = mode === 'hybrid'
  const h = fr(screen, hybrid ? 'Header · hybrid paper strip' : 'Header · digital tab bar', { w: 1440, h: hybrid ? 59 : 57, fill: hybrid ? SURF : CANVAS, effects: hybrid ? [sh(0, 3)] : [] })
  rect(h, { name: 'bottom border', x: 0, y: hybrid ? 57 : 56, w: 1440, h: hybrid ? 2 : 1, fill: hybrid ? INK : '#7DD3FC66' })
  photo({ dig: !hybrid }, h, 36, 36, { x: 160, y: 10, stroke: hybrid ? INK : '#7DD3FCB3', strokeWeight: hybrid ? 2 : 1, rotation: hybrid ? 3 : 0 })
  tx(h, PROFILE.name.toUpperCase().replace(/ /g, '_'), { ...Mo(13, 'Bold', '5%'), fill: INK, x: 208, y: 12 })
  ell(h, { x: 208, y: 36, w: 6, h: 6, fill: GREEN })
  tx(h, hybrid ? 'DESK + WORKSPACE' : 'WORKSPACE ONLINE', { ...Mo(10), fill: INK2, x: 220, y: 31 })
  const nav = fr(h, 'Nav · tabs', { x: 400, y: 0, w: 640, h: 56, layout: 'horizontal', mainAlign: 'center' })
  NAV.forEach((n, i) => {
    const on = n.to === path
    const t = fr(nav, `tab · ${n.label}`, { h: 56, layout: 'horizontal', gap: 6, crossAlign: 'center', padding: [0, 12, 0, 12], sizingH: 'hug', fill: on ? (hybrid ? SY : '#7DD3FC1A') : '#00000000', ...(on ? { stroke: hybrid ? BLUE : INK2, strokeBottomWeight: 2, strokeTopWeight: 0, strokeLeftWeight: 0, strokeRightWeight: 0 } : {}) })
    tx(t, String(i + 1).padStart(2, '0'), { ...Mo(11), fill: on && hybrid ? '#18181B' : INK2, opacity: 0.5 })
    tx(t, on ? `[${n.label.toUpperCase()}]` : n.label.toUpperCase(), { ...Mo(11), fill: on ? (hybrid ? '#18181B' : INK) : INK2 })
  })
  const r = fr(h, 'controls', { x: 1050, y: 12, w: 230, h: 32, layout: 'horizontal', gap: 8, mainAlign: 'max', crossAlign: 'center' })
  const snd = fr(r, 'sound button', { h: 32, layout: 'horizontal', crossAlign: 'center', padding: [0, 10, 0, 10], sizingH: 'hug', stroke: hybrid ? '#52525B99' : '#7DD3FC99', strokeWeight: 1, strokeAlign: 'inside' })
  tx(snd, 'SND:ON', { ...Mo(10), fill: INK2 })
  modePicker(r, hybrid ? 'hybrid' : 'blueprint', hybrid ? 'hybrid' : 'mono')
}
function pageBack(ctx, screen, label) {
  const s = fr(screen, 'Page back bar', { w: 1152, layout: 'horizontal', gap: 12, crossAlign: 'center', padding: [48, 20, 0, 20], sizingV: 'hug' })
  const b = fr(s, 'button · overview', { layout: 'horizontal', padding: [8, 12, 8, 12], sizingH: 'hug', sizingV: 'hug', fill: SURF, ...(ctx.dig ? { stroke: INK2, strokeWeight: 1, cornerRadius: 2 } : { stroke: INK, strokeWeight: 2, strokeAlign: 'inside', effects: [sh(3, 3)] }) })
  tx(b, '← OVERVIEW', { ...Mo(12, 'Bold'), fill: INK })
  tx(s, `/ ${label.toUpperCase()}`, { ...Mo(12), fill: INK2 })
}
function pageOutro(ctx, screen) {
  const s = section(screen, 'Page outro', 0, 128)
  const c = fr(s, 'outro card', { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'center', padding: 24, sizingH: 'fill', sizingV: 'hug', ...paperProps(ctx) })
  tx(c, "Like what you see? Let's build something together.", { ...D(20, 'Bold', '-2%'), fill: INK })
  btn(ctx, c, 'Get in touch →', 'primary')
}
function footer(ctx, screen) {
  const s = section(screen, 'Footer', 0, 112)
  const r = fr(s, 'ruler', { h: 36, sizingH: 'fill', clip: true, fill: ctx.dig ? '#00000000' : '#F3DFB4', stroke: ctx.dig ? '#7DD3FC66' : '#18181B', strokeWeight: ctx.dig ? 1 : 2, strokeAlign: 'inside' })
  for (let i = 0; i < 112; i++) rect(r, { name: 'tick', x: i * 10, y: 0, w: i % 5 ? 1 : 1.5, h: i % 5 ? 7 : 13, fill: ctx.dig ? (i % 5 ? '#7DD3FC73' : INK2) : '#18181B' })
  for (let i = 0; i < 23; i++) tx(r, String(i), { ...Mo(9, 'Regular', '0%'), fill: ctx.dig ? INK2 : '#18181B', x: i * 50 + 3, y: 15 })
  spacer(s, 24)
  const row = fr(s, 'footer text', { layout: 'horizontal', mainAlign: 'spaceBetween', sizingH: 'fill', sizingV: 'hug' })
  tx(row, `© 2025 ${PROFILE.name.toUpperCase()} · DRAFTED BY HAND, SPED UP BY AI`, { ...Mo(11), fill: INK2 })
  tx(row, 'SHEET 01 OF 01 · SCALE 1:1', { ...Mo(11), fill: INK2 })
}
function dock(ctx, p, o = {}) {
  const d = fr(p, 'Dock · floating toolbar (fixed)', { layout: 'horizontal', gap: 4, crossAlign: 'center', padding: [6, 8, 6, 8], sizingH: 'hug', sizingV: 'hug', ...paperProps(ctx), cornerRadius: 999, ...o })
  const b = (l, name, on) => {
    const f = fr(d, name, { w: 40, h: 40, cornerRadius: 20, layout: 'horizontal', mainAlign: 'center', crossAlign: 'center', fill: on ? INK : '#00000000' })
    tx(f, l, { ...Mo(12, 'Bold', '0%'), fill: on ? CANVAS : INK })
  }
  const div = () => rect(d, { name: 'divider', w: 2, h: 24, fill: ctx.dig ? '#E0F2FE33' : '#18181B33' })
  b('V', 'Select / Drag (V)', true); b('P', 'Marker (P)'); b('N', 'Sticky note (N)'); div()
  ;['ink-primary', 'marker/blue', 'marker/orange', 'marker/red', 'marker/green'].forEach((c, i) =>
    ell(d, { name: 'swatch ' + c, w: 24, h: 24, fill: V(c), stroke: INK, strokeWeight: 2, ...(i === 3 ? { effects: [{ type: 'dropShadow', color: '#18181B', offset: [0, 0], radius: 0, spread: 3 }] } : {}) }))
  div(); b('⌫', 'Clear ink'); div(); b('B', 'Background (B)')
  return d
}
function coords(ctx, p, o = {}) {
  const c = fr(p, 'Live coordinates (fixed, xl+)', { layout: 'horizontal', padding: [6, 10, 6, 10], sizingH: 'hug', sizingV: 'hug', fill: SURF, stroke: INK, strokeWeight: 2, strokeAlign: 'inside', ...o })
  tx(c, 'X: 0420 | Y: 0180', { ...Mo(11, 'Regular', '0%'), fill: INK2 })
  return c
}

/* ------------------------------------------------------------------ sections */
function intro(ctx, screen) {
  const s = section(screen, 'Intro / About [BLK_01] · Showcase.tsx Intro()', 80, 96, { layout: 'horizontal', gap: 64 })
  coffee(ctx, s, 599, 16, 128)
  doodle(ctx, s, STAR, 200, 150, 36, '#EA580C99', 12)
  circuit(ctx, s, -144, 40, 208, 320)
  circuit(ctx, s, 1152 + 160 - 208, 500, 208, 320, true)
  const L = fr(s, 'left column', { w: 611, layout: 'vertical', sizingV: 'hug' })
  chip(ctx, L, `[BLK_01] ABOUT ME · ${PROFILE.location.toUpperCase()}`, -1)
  spacer(L, 24)
  tx(L, hs(ctx, "Hi, I'm"), { ...hand(ctx, 30), fill: RED, rotation: rot(ctx, -2) })
  spacer(L, 4)
  const nw = fr(L, 'name + marker underline', { w: 100, h: 100, layout: 'horizontal' })
  rect(nw, ctx.dig ? { name: 'underline', x: 0, y: 90, w: 100, h: 6, fill: INK2, abs: true, constraints: { horizontal: 'leftRight', vertical: 'scale' } } : { name: 'marker underline', x: 0, y: 62, w: 100, h: 30, fill: '#EA580C61', abs: true, constraints: { horizontal: 'leftRight', vertical: 'scale' } })
  tx(nw, PROFILE.name, { ...D(96, 'Bold', '-4%', '92%'), fill: INK })
  set(nw, { sizingH: 'hug', sizingV: 'hug' })
  spacer(L, 24)
  const role = `${PROFILE.role} who builds software block by block, with AI as the power tool on my bench.`
  const r = tx(L, role, { ...D(28, 'Medium', '-2%', '130%'), fill: INK, w: 611, textAutoResize: 'height' })
  const at = role.indexOf('power tool')
  cmd('text.style', { id: ref(r), start: at, end: at + 10, textFills: ['#2563EB'] })
  spacer(L, 24)
  tx(L, PROFILE.bio.join('\n'), { ...D(17, 'Regular', '0%', '162%'), fill: INK2, w: 576, textAutoResize: 'height', paragraphSpacing: 12 })
  spacer(L, 36)
  const b = fr(L, 'CTAs', { layout: 'horizontal', gap: 16, sizingH: 'hug', sizingV: 'hug' })
  btn(ctx, b, 'See my projects ↓', 'primary')
  btn(ctx, b, 'Grab a marker', 'secondary', '(P)')
  spacer(L, 56)
  const q = fr(L, 'Quick facts card', { w: 611, h: 100, layout: 'vertical', ...paperProps(ctx) })
  brackets(ctx, q, 611, 100)
  tape(ctx, q, 'washi-red', 32, -12, -3); tape(ctx, q, 'washi-red', 611 - 128, -12, 3, 96, { horizontal: 'right', vertical: 'top' })
  const qt = fr(q, 'title', { layout: 'horizontal', padding: [16, 20, 6, 20], sizingH: 'fill', sizingV: 'hug', stroke: RED, strokeBottomWeight: 2, strokeTopWeight: 0, strokeLeftWeight: 0, strokeRightWeight: 0 })
  tx(qt, hs(ctx, 'quick facts'), { ...hand(ctx, 20), fill: RED })
  const g = fr(q, 'stats', { layout: 'horizontal', sizingH: 'fill', sizingV: 'hug' })
  ;[[`${PROFILE.years}`, 'years building'], [PROFILE.shipped, 'products shipped'], [String(AWARDS.length), 'awards won'], [String(CERTIFICATES.length), 'certifications']].forEach(([n, l], i) => {
    const c = fr(g, 'stat · ' + l, { layout: 'vertical', gap: 8, padding: [16, 20, 16, 20], sizingH: 'fill', sizingV: 'hug', ...(i ? { stroke: LINE(ctx), strokeLeftWeight: 2, strokeTopWeight: 0, strokeRightWeight: 0, strokeBottomWeight: 0 } : {}) })
    tx(c, n, { ...D(36, 'Bold', '-4%', '100%'), fill: INK })
    tx(c, l.toUpperCase(), { ...Mo(10), fill: INK2 })
  })
  set(q, { sizingV: 'hug' })
  spacer(L, 32)
  const av = fr(L, 'availability + languages', { layout: 'horizontal', gap: 24, crossAlign: 'center', sizingH: 'hug', sizingV: 'hug' })
  const a1 = fr(av, 'available', { layout: 'horizontal', gap: 8, crossAlign: 'center', sizingH: 'hug', sizingV: 'hug' })
  ell(a1, { w: 10, h: 10, fill: GREEN }); tx(a1, 'AVAILABLE', { ...Mo(12, 'Regular', '5%'), fill: GREEN }); tx(a1, 'from Aug 2025', { ...Mo(12, 'Regular', '5%'), fill: INK2 })
  const a2 = fr(av, 'languages', { layout: 'horizontal', gap: 8, crossAlign: 'center', sizingH: 'hug', sizingV: 'hug' })
  tx(a2, '◎', { ...Mo(13), fill: INK2 })
  PROFILE.languages.forEach((l) => tag(ctx, a2, l.toUpperCase()))
  if (ctx.dig) { spacer(L, 64); neon(ctx, L, 'open for work', '#F472B6') }

  const R = fr(s, 'right column', { w: 437, h: 720 })
  const pol = fr(R, 'Polaroid (portrait)', { x: 26, y: 16, w: 384, h: 100, layout: 'vertical', padding: [12, 12, 56, 12], ...(ctx.dig ? paperProps(ctx) : { fill: '#FFFFFF', stroke: '#18181B', strokeWeight: 2, strokeAlign: 'inside', effects: [sh(5, 6, '#18181BD9')] }), rotation: rot(ctx, -2) })
  brackets(ctx, pol, 384, 100)
  pin(ctx, pol, 'red', 20, 182, -10, { horizontal: 'center', vertical: 'top' })
  photo(ctx, pol, 360, 450, { stroke: ctx.dig ? '#7DD3FC66' : '#18181B', strokeWeight: 2 })
  tape(ctx, pol, 'duct', 384 - 70, 100 - 14, -38, 96, { horizontal: 'right', vertical: 'bottom' })
  tx(pol, hs(ctx, PROFILE.photoCaption), { ...hand(ctx, 30), fill: ctx.dig ? INK2 : '#18181B', w: 360, textAlign: 'center', y: 100 - 46, abs: true, constraints: { horizontal: 'leftRight', vertical: 'bottom' } })
  set(pol, { sizingV: 'hug' })
  const st = fr(R, 'Rubber stamp · HAND-CRAFTED (click = stamp sound)', { x: 2, y: 470, layout: 'horizontal', padding: [4, 12, 4, 12], sizingH: 'hug', sizingV: 'hug', fill: ctx.dig ? '#00000000' : '#FFFFFFCC', stroke: ORANGE, strokeWeight: ctx.dig ? 1 : 3, strokeAlign: 'inside', rotation: rot(ctx, -10) })
  tx(st, 'HAND-CRAFTED', { ...Mo(14, 'Bold'), fill: ORANGE })
  if (!ctx.dig) tx(R, "hi, that's me ↖", { ...hand(ctx, 24), fill: RED, x: 250, y: 560, rotation: 4 })
  pencil(ctx, R, 10, 650, 240, -8)
  splatter(ctx, R, 330, -40, 80, '#2563EB')
  tablet(ctx, R, -14, 520, 240)
  const n1 = fr(R, 'Draggable sticky · yellow', { x: -38, y: -8, w: 160, layout: 'vertical', padding: 12, sizingV: 'hug', ...stickyProps(ctx, SY), rotation: rot(ctx, -5) })
  tx(n1, hs(ctx, 'Press P and circle something you like!'), { ...hand(ctx, 20), fill: ctx.dig ? INK : '#18181B', w: 136, textAutoResize: 'height', lineHeight: '120%' })
  const n2 = fr(R, 'Draggable sticky · blue', { x: 330, y: 270, w: 128, layout: 'vertical', padding: 10, sizingV: 'hug', ...stickyProps(ctx, SB), rotation: rot(ctx, 6) })
  tx(n2, hs(ctx, 'Psst, you can drag me.'), { ...hand(ctx, 18), fill: ctx.dig ? INK : '#18181B', w: 108, textAutoResize: 'height', lineHeight: '115%' })
}
function stickyProps(ctx, fill) {
  return ctx.dig ? { fill: '#7DD3FC14', stroke: '#7DD3FC8C', strokeWeight: 1, effects: [glow('#38BDF81F', 18)] } : { fill, stroke: '#18181B', strokeWeight: 2, strokeAlign: 'inside', effects: [sh(4, 4)] }
}

function journey(ctx, screen) {
  const s = section(screen, 'Journey board [BOARD_01] · Journey.tsx', 96, 96)
  sectionLabel(ctx, s, 'BOARD_01', 'My journey so far', 'pinned up as I go')
  const B = fr(s, 'Cork board (desktop: absolute layout)', { w: 1112, h: 780, clip: true, cornerRadius: 6, ...(ctx.dig ? { fill: SURF, stroke: '#7DD3FC73', strokeWeight: 1, effects: [glow('#38BDF814', 40)] } : { fill: V('desk/cork'), stroke: V('desk/frame'), strokeWeight: 14, strokeAlign: 'inside', effects: [sh(6, 7), { type: 'innerShadow', color: '#00000059', offset: [0, 3], radius: 10, spread: 0 }] }) })
  if (ctx.dig) { ruled(B, { w: 1112, n: 33, step: 24, color: '#7DD3FC14' }); ruled(B, { n: 47, step: 24, color: '#7DD3FC14', vertical: true, len: 780 }) }
  else for (let i = 0; i < 520; i++) ell(B, { name: 'cork speckle', x: 14 + ((i * 131.7) % 1084), y: 14 + ((i * 53.3) % 752), w: 2.2, h: 2.2, fill: i % 3 ? V('desk/cork-dark') : V('desk/cork-light') })
  const IW = 1084, IH = 752, OX = 14, OY = 14
  const px = (it) => [OX + (it.x / 100) * IW, OY + (it.y / 100) * IH, (it.w / 100) * IW]
  const pts = JOURNEY.map((it) => { const [x, y, w] = px(it); return [x + w / 2, OY + ((it.y + 0.6) / 100) * IH] })
  const d = pts.map(([x, y], i) => (i === 0 ? `M${x.toFixed(1)} ${y.toFixed(1)}` : `Q${((pts[i - 1][0] + x) / 2).toFixed(1)} ${(Math.max(pts[i - 1][1], y) + 46).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`)).join(' ')
  vec(B, d, { name: ctx.dig ? 'signal line' : 'red yarn', x: 0, y: 0, stroke: ctx.dig ? '#7DD3FC' : '#DC2626', strokeWeight: 2, ...(ctx.dig ? { effects: [glow('#7DD3FC', 3)] } : {}) })
  const pinOrder = ['red', 'blue', 'green', 'yellow', 'orange', 'black', 'red', 'blue']
  JOURNEY.forEach((it, i) => {
    const [x, y, w] = px(it)
    const r = it.kind === 'card' ? 0 : rot(ctx, it.rot)
    let f
    if (it.kind === 'photo') {
      f = fr(B, `${it.year} · photo`, { x, y, w, layout: 'vertical', gap: 8, padding: [8, 8, 12, 8], sizingV: 'hug', rotation: r, ...(ctx.dig ? paperProps(ctx) : { fill: '#FFFFFF', stroke: '#18181B', strokeWeight: 2, strokeAlign: 'inside', effects: [sh(3, 4, '#18181B80')] }) })
      const ph = fr(f, 'project photo', { w: w - 16, h: (w - 16) * 0.75, fill: ctx.dig ? '#0B2A45' : '#ECE7DE', stroke: ctx.dig ? '#7DD3FC66' : '#18181B', strokeWeight: 1, layout: 'vertical', mainAlign: 'center', crossAlign: 'center' })
      tx(ph, 'PROJECT PHOTO', { ...Mo(9), fill: ctx.dig ? '#7DD3FC' : '#71717A' })
      tx(f, it.year, { ...Mo(10, 'Bold'), fill: ctx.dig ? RED : '#E11D48' })
      tx(f, it.title, { ...D(15, 'Bold', '0%', '120%'), fill: ctx.dig ? INK : '#18181B', w: w - 16, textAutoResize: 'height' })
      tx(f, hs(ctx, it.text), { ...hand(ctx, 18), fill: ctx.dig ? INK : '#52525B', w: w - 16, textAutoResize: 'height', lineHeight: '110%' })
    } else if (it.kind === 'sticky') {
      f = fr(B, `${it.year} · sticky`, { x, y, w, layout: 'vertical', gap: 4, padding: 16, sizingV: 'hug', rotation: r, ...stickyProps(ctx, STICKY[it.color]) })
      tx(f, it.year, { ...Mo(10, 'Bold'), fill: ctx.dig ? RED : '#E11D48' })
      tx(f, it.title, { ...D(16, 'Bold', '0%', '120%'), fill: ctx.dig ? INK : '#18181B', w: w - 32, textAutoResize: 'height' })
      tx(f, hs(ctx, it.text), { ...hand(ctx, 20), fill: ctx.dig ? INK : '#27272A', w: w - 32, textAutoResize: 'height', lineHeight: '120%' })
    } else {
      f = fr(B, `${it.year} · index card`, { x, y, w, h: 100, layout: 'vertical', gap: 6, padding: [10, 16, 16, 16], ...paperProps(ctx, { s: 3 }) })
      if (!ctx.dig) { const rb = rulesBox(f, w, 100); rect(rb, { name: 'red header rule', x: 0, y: 38, w, h: 2, fill: V('rule/red') }); ruled(rb, { w, n: 8, step: 24, start: 63, color: V('rule/blue') }) }
      brackets(ctx, f, w, 100)
      const row = fr(f, 'row', { layout: 'horizontal', mainAlign: 'spaceBetween', sizingH: 'fill', h: 28, crossAlign: 'center' })
      tx(row, it.year, { ...Mo(10, 'Bold'), fill: RED }); tx(row, 'MILESTONE', { ...Mo(10), fill: INK2 })
      tx(f, it.title, { ...D(17, 'Bold', '0%', '140%'), fill: INK, w: w - 32, textAutoResize: 'height' })
      tx(f, hs(ctx, it.text), { ...hand(ctx, 20), fill: INK2, w: w - 32, textAutoResize: 'height', lineHeight: '120%' })
      set(f, { sizingV: 'hug' })
    }
    pin(ctx, f, pinOrder[i], 18, w / 2 - 9, -10, { horizontal: 'center', vertical: 'top' })
  })
  if (!ctx.dig) {
    const t = fr(B, 'to be continued (note)', { x: 14 + 0.46 * IW, y: 780 - 14 - 60, layout: 'horizontal', padding: [6, 12, 6, 12], sizingH: 'hug', sizingV: 'hug', fill: '#FFFFFF', stroke: '#18181B', strokeWeight: 2, rotation: 3 })
    tx(t, 'to be continued...', { fontFamily: CV, fontStyle: 'Regular', fontSize: 20, fill: '#18181B' })
    doodle(ctx, B, STAR, 14 + 0.44 * IW, 14 + 0.45 * IH, 40, '#18181B66')
  }
}

const STEPS = [
  { n: '01', title: 'Vision', who: 'HUMAN', body: 'Talk to the people involved, sketch the problem on paper, decide what not to build.' },
  { n: '02', title: 'Blocks', who: 'HUMAN', body: 'Split the system into small, testable blocks with clear inputs and outputs.' },
  { n: '03', title: 'Hyperboost', who: 'AI + HUMAN', body: 'AI drafts code, tests and refactors at speed. I review every line it writes.', ai: true },
  { n: '04', title: 'Ship', who: 'HUMAN SIGN-OFF', body: 'Measure, document and deploy. Nothing goes live without my sign-off.', done: true },
]
function stepBox(ctx, p, s, i) {
  const ink = ctx.dig ? INK : '#27272A'
  const f = fr(p, `StepBox ${s.n} · ${s.title}`, { layout: 'vertical', gap: 4, padding: 16, sizingH: 'fill', sizingV: 'hug', fill: s.ai ? '#2563EB' : '#00000000', stroke: ctx.dig ? '#7DD3FC80' : '#27272A', strokeWeight: ctx.dig ? 1 : 2.5, strokeAlign: 'inside', cornerRadius: ctx.dig ? 0 : [14, 6, 12, 8][i], rotation: rot(ctx, [-1.2, 0.8, -0.6, 1][i]) })
  const row = fr(f, 'row', { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'center', sizingH: 'fill', sizingV: 'hug' })
  tx(row, `STEP_${s.n}`, { ...Mo(11), fill: s.ai ? '#FFFFFF' : ink, opacity: 0.7 })
  if (s.ai) tx(row, '✦', { ...Mo(14), fill: '#FFFFFF' })
  if (s.done) { const v = fr(row, 'VERIFIED stamp', { layout: 'horizontal', padding: [0, 6, 0, 6], sizingH: 'hug', sizingV: 'hug', stroke: ctx.dig ? GREEN : '#16A34A', strokeWeight: 2, rotation: rot(ctx, -8) }); tx(v, 'VERIFIED', { ...Mo(10, 'Bold', '0%'), fill: ctx.dig ? GREEN : '#16A34A' }) }
  tx(f, s.title, { ...D(24, 'Bold', '-3%'), fill: s.ai ? '#FFFFFF' : ink })
  tx(f, s.who, { ...Mo(10, 'Regular', '5%'), fill: s.ai ? '#FFFFFFCC' : ctx.dig ? INK2 : '#52525B' })
  tx(f, hs(ctx, s.body), { ...hand(ctx, 21), fill: s.ai ? '#FFFFFFE6' : ctx.dig ? INK : '#3F3F46', sizingH: 'fill', textAutoResize: 'height', lineHeight: '115%' })
}
function processSection(ctx, screen) {
  const s = section(screen, 'Process · The workbench [BLK_02] · Sections.tsx Process()', 96, 96)
  sectionLabel(ctx, s, 'BLK_02', 'The workbench', 'a spread from my sketchbook')
  oscilloscope(ctx, s, 908, 96, 224)
  const wrap = fr(s, 'center', { layout: 'horizontal', mainAlign: 'center', sizingH: 'fill', sizingV: 'hug' })
  const sb = fr(wrap, 'Sketchbook spread', { w: 1024, h: 100, layout: 'horizontal', padding: ctx.dig ? 0 : 12, ...(ctx.dig ? paperProps(ctx) : { fill: '#2B2420', cornerRadius: 10, stroke: '#18181B', strokeWeight: 2, strokeAlign: 'inside', effects: [sh(6, 7)] }) })
  brackets(ctx, sb, 1024, 100)
  const page = (name, side) => fr(sb, name, { layout: 'vertical', padding: [32, 40, 48, 40], sizingH: 'fill', sizingV: 'hug', fill: ctx.dig ? '#00000000' : '#FBF7EE', cornerRadius: ctx.dig ? 0 : side === 'l' ? [4, 2, 2, 4] : [2, 4, 4, 2], ...(ctx.dig && side === 'r' ? { stroke: '#7DD3FC40', strokeLeftWeight: 1, strokeTopWeight: 0, strokeRightWeight: 0, strokeBottomWeight: 0 } : {}) })
  const arrow = (p) => tx(p, '↓', { ...hand(ctx, 30), fill: ctx.dig ? RED : '#E11D48', sizingH: 'fill', textAlign: 'center' })
  const L = page('left page', 'l')
  tx(L, hs(ctx, 'How I work'), { ...hand(ctx, 30), fill: ctx.dig ? INK : '#27272A' })
  tx(L, 'BLOCK BY BLOCK · HUMAN FIRST', { ...Mo(10), fill: ctx.dig ? INK2 : '#71717A' })
  spacer(L, 24)
  stepBox(ctx, L, STEPS[0], 0); arrow(L); stepBox(ctx, L, STEPS[1], 1)
  doodle(ctx, L, BULB_D, 420, 24, 56, '#A1A1AA')
  tx(L, '12', { ...Mo(11), fill: '#A1A1AA', x: 24, y: 420, abs: true, constraints: { horizontal: 'left', vertical: 'bottom' } })
  const R = page('right page', 'r')
  tx(R, hs(ctx, '→ continued'), { ...hand(ctx, 24), fill: ctx.dig ? RED : '#E11D48', sizingH: 'fill', textAlign: 'right' })
  spacer(R, 36)
  stepBox(ctx, R, STEPS[2], 2); arrow(R); stepBox(ctx, R, STEPS[3], 3)
  spacer(R, 24)
  tx(R, hs(ctx, "↙ AI speeds it up. It doesn't decide."), { ...hand(ctx, 24), fill: ctx.dig ? RED : '#E11D48', sizingH: 'fill', textAlign: 'right', rotation: rot(ctx, 2) })
  set(sb, { sizingV: 'hug' })
  set(L, { sizingV: 'fill' })
  if (!ctx.dig) {
    for (let i = 0; i < 14; i++) rect(sb, { name: 'wire ring', x: 512 - 18, y: 30 + i * 32, w: 36, h: 7, cornerRadius: 4, fill: '#D1D5DB', stroke: '#3F3F46', strokeWeight: 2, abs: true })
    rect(sb, { name: 'elastic band', x: 1024 - 52, y: -12, w: 12, h: 520, cornerRadius: 2, fill: '#18181B', abs: true, constraints: { horizontal: 'right', vertical: 'topBottom' } })
    vec(sb, 'M0 0 H16 V56 L8 44 L0 56 Z', { name: 'ribbon bookmark', x: 389, y: 500, fill: '#E11D48', abs: true, constraints: { horizontal: 'left', vertical: 'bottom' } })
  }
}
function projectsPreview(ctx, screen) {
  const s = section(screen, 'Projects preview [BLK_03] · Sections.tsx ProjectsPreview()', 96, 96)
  sectionLabel(ctx, s, 'BLK_03', 'Projects', 'a peek inside the filing cabinet')
  doodle(ctx, s, BOLT, 1152 - 56 - 56, 80, 56, '#EA580C99', 12)
  coffee(ctx, s, 1152 - 144 - 112, 32, 112)
  chipProp(ctx, s, 1152 - 48 - 96, 80, 'PRJ-03')
  circuit(ctx, s, -144, 40, 208, 320)
  const g = fr(s, 'folders', { layout: 'horizontal', gap: 32, sizingH: 'fill', sizingV: 'hug', crossAlign: 'min' })
  PROJECTS.slice(0, 3).forEach((p) => {
    const c = fr(g, `folder · ${p.id}`, { layout: 'vertical', sizingH: 'fill', sizingV: 'hug', padding: [32, 0, 0, 0] })
    const tab = fr(c, 'folder tab', { x: 20, y: 0, h: 34, layout: 'horizontal', crossAlign: 'center', padding: [0, 16, 0, 16], sizingH: 'hug', abs: true, ...folderTab(ctx) })
    tx(tab, p.id, { ...Mo(11, 'Bold'), fill: ctx.dig ? INK2 : INK })
    const f = fr(c, 'folder', { layout: 'vertical', padding: 12, sizingH: 'fill', sizingV: 'hug', ...paperProps(ctx, { fill: V('desk/manila') }) })
    const sh2 = fr(f, 'sheet', { layout: 'vertical', gap: 0, padding: 20, sizingH: 'fill', sizingV: 'hug', fill: ctx.dig ? '#00000000' : SURF, stroke: ctx.dig ? '#7DD3FC2E' : INK, strokeWeight: ctx.dig ? 1 : 2, strokeAlign: 'inside' })
    const t = fr(sh2, 'title row', { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'min', sizingH: 'fill', sizingV: 'hug' })
    tx(t, p.name, { ...D(24, 'Bold', '-3%'), fill: INK })
    ell(t, { name: 'status ' + p.status, w: 10, h: 10, fill: p.status === 'DEPLOYED' ? GREEN : BLUE })
    spacer(sh2, 4)
    tx(sh2, `${p.year} · ${p.role.toUpperCase()}`, { ...Mo(11), fill: INK2 })
    spacer(sh2, 12)
    tx(sh2, p.summary, { ...D(15, 'Regular', '0%', '162%'), fill: INK2, sizingH: 'fill', textAutoResize: 'height', maxLines: 3 })
    spacer(sh2, 16)
    outcome(ctx, sh2, p.outcome, 14)
    spacer(sh2, 20)
    tx(sh2, 'OPEN SCHEMATIC ↗', { ...Mo(12, 'Medium', '0%'), fill: INK, textDecoration: 'underline' })
  })
  explore(ctx, s, 3, PROJECTS.length + SIDE_PROJECTS.length, 'projects')
}
function folderTab(ctx) {
  return ctx.dig ? { fill: SURF, stroke: '#7DD3FC66', strokeWeight: 1, strokeBottomWeight: 0, strokeTopWeight: 1, strokeLeftWeight: 1, strokeRightWeight: 1 } : { fill: V('desk/manila'), stroke: INK, strokeTopWeight: 2, strokeLeftWeight: 2, strokeRightWeight: 2, strokeBottomWeight: 0, cornerRadius: [10, 10, 0, 0] }
}
function outcome(ctx, p, text, size) {
  const o = fr(p, 'outcome', { layout: 'horizontal', padding: [0, 0, 0, 12], sizingH: 'fill', sizingV: 'hug', stroke: ORANGE, strokeLeftWeight: 4, strokeTopWeight: 0, strokeRightWeight: 0, strokeBottomWeight: 0 })
  tx(o, text, { ...D(size, 'Bold', '0%', '140%'), fill: INK, sizingH: 'fill', textAutoResize: 'height' })
}
function levelBlocks(p, level, ai) {
  const f = fr(p, `level ${level}/5`, { layout: 'horizontal', gap: 4, sizingH: 'hug', sizingV: 'hug' })
  for (let i = 0; i < 5; i++) rect(f, { w: 20, h: 14, fill: i < level ? (ai ? BLUE : INK) : SURF, stroke: INK, strokeWeight: 2, strokeAlign: 'inside' })
}
function graphSheet(ctx, p, name, w, h, o = {}) {
  const f = fr(p, name, { w, h, layout: 'vertical', ...paperProps(ctx), ...o })
  if (!ctx.dig) { const rb = rulesBox(f, w, h); ruled(rb, { w, n: Math.ceil((h + 200) / 18), step: 18, color: V('rule/blue') }); ruled(rb, { n: Math.ceil(w / 18), step: 18, color: V('rule/blue'), vertical: true, len: h + 200 }) }
  brackets(ctx, f, w, h)
  return f
}
function binderClip(ctx, p, x, y) {
  if (ctx.dig) return
  const g = fr(p, 'binder clip', { x, y, w: 64, h: 50, abs: true })
  vec(g, 'M7 24 L0 0 H38 L31 24', { x: 13, y: 4, stroke: '#18181B', strokeWeight: 4, strokeJoin: 'round' })
  vec(g, 'M0 0 H52 L47 20 H5 Z', { x: 6, y: 26, fill: '#27272A', stroke: '#18181B', strokeWeight: 2 })
}
function allSkills() { return SKILLS.flatMap((g) => g.skills.map((sk) => ({ ...sk, ai: g.ai, group: g.title }))) }
function skillsPreview(ctx, screen) {
  const s = section(screen, 'Skills preview [BLK_04] · Showcase.tsx Skills preview', 96, 96)
  sectionLabel(ctx, s, 'BLK_04', 'Skills', 'the sharpest tools on the bench')
  splatter(ctx, s, 1152 - 40 - 96, 64, 96, '#16A34A')
  chipProp(ctx, s, 1152 - 48 - 96, 80, 'SKL-08')
  const top = [...allSkills()].sort((a, b) => b.level - a.level).slice(0, 8)
  const g = graphSheet(ctx, s, 'Graph sheet · top 8', 1112, 232, { padding: [40, 32, 32, 32], sizingH: 'fill' })
  binderClip(ctx, g, 524, -28)
  const cols = fr(g, 'two columns', { layout: 'horizontal', gap: 48, sizingH: 'fill', sizingV: 'hug' })
  ;[top.slice(0, 4), top.slice(4)].forEach((list, ci) => {
    const c = fr(cols, 'col ' + ci, { layout: 'vertical', gap: 14, sizingH: 'fill', sizingV: 'hug' })
    list.forEach((sk) => {
      const r = fr(c, 'skill · ' + sk.name, { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'center', sizingH: 'fill', sizingV: 'hug' })
      const l = fr(r, 'label', { layout: 'horizontal', gap: 8, crossAlign: 'baseline', sizingH: 'hug', sizingV: 'hug' })
      tx(l, sk.name, { ...D(15, 'Medium', '0%'), fill: INK }); tx(l, sk.group.toUpperCase(), { ...Mo(10), fill: INK2 })
      levelBlocks(r, sk.level, sk.ai)
    })
  })
  set(g, { sizingV: 'hug' })
  explore(ctx, s, 8, allSkills().length + SOFT_SKILLS.length, 'skills')
}
function skillsFull(ctx, screen) {
  const s = section(screen, 'Skills (full) [BLK_04] · Showcase.tsx Skills()', 64, 64)
  sectionLabel(ctx, s, 'BLK_04', 'Skills', 'measured block by block')
  const grid = fr(s, 'skill sheets 2×2', { layout: 'horizontal', wrap: true, gap: 32, crossGap: 56, sizingH: 'fill', sizingV: 'hug' })
  SKILLS.forEach((g) => {
    const f = graphSheet(ctx, grid, `Graph sheet · ${g.title}`, 540, 286, { padding: [32, 24, 24, 24], gap: 12 })
    binderClip(ctx, f, 238, -28)
    const hd = fr(f, 'header', { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'center', padding: [0, 0, 12, 0], sizingH: 'fill', sizingV: 'hug', stroke: INK, strokeBottomWeight: 2, strokeTopWeight: 0, strokeLeftWeight: 0, strokeRightWeight: 0 })
    tx(hd, (g.ai ? '✦ ' : '') + g.title, { ...D(20, 'Bold', '-3%'), fill: g.ai ? BLUE : INK })
    tx(hd, `[${g.id}]`, { ...Mo(11), fill: INK2 })
    spacer(f, 4)
    g.skills.forEach((sk) => {
      const r = fr(f, 'skill · ' + sk.name, { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'center', sizingH: 'fill', sizingV: 'hug' })
      tx(r, sk.name, { ...D(15, 'Medium', '0%'), fill: INK })
      const rr = fr(r, 'level', { layout: 'horizontal', gap: 12, crossAlign: 'center', sizingH: 'hug', sizingV: 'hug' })
      levelBlocks(rr, sk.level, g.ai); tx(rr, `${sk.level}/5`, { ...Mo(11), fill: INK2 })
    })
    set(f, { sizingV: 'hug' })
  })
  spacer(s, 64)
  const row = fr(s, 'soft skills', { layout: 'horizontal', gap: 20, crossAlign: 'center', sizingH: 'fill', sizingV: 'hug' })
  tx(row, 'ALSO ON THE BENCH →', { ...Mo(12), fill: INK2 })
  SOFT_SKILLS.forEach((sk, i) => {
    const n = fr(row, 'Draggable sticky · ' + sk, { layout: 'horizontal', padding: [8, 16, 8, 16], sizingH: 'hug', sizingV: 'hug', ...stickyProps(ctx, [SY, SO, SB][i % 3]), rotation: rot(ctx, [-3, 2, -1.5, 3][i % 4]) })
    tx(n, hs(ctx, sk), { ...hand(ctx, 24), fill: ctx.dig ? INK : '#18181B' })
  })
}
function rosette(ctx, p, place) {
  const r = place.startsWith('2') ? ['#A1A1AA', '#F4F4F5', '2ND'] : place.startsWith('1') ? ['#F59E0B', '#FDE68A', '1ST'] : place === 'WINNER' ? ['#F59E0B', '#FDE68A', 'WIN'] : ['#2563EB', '#BFDBFE', 'MVP']
  if (ctx.dig) {
    const f = fr(p, 'badge ' + r[2], { w: 64, h: 64, layout: 'horizontal', mainAlign: 'center', crossAlign: 'center', stroke: INK2, strokeWeight: 1 })
    tx(f, r[2], { ...Mo(12, 'Bold', '0%'), fill: INK2 })
    return
  }
  const g = fr(p, 'rosette ' + r[2], { w: 64, h: 92 })
  vec(g, 'M10 0 L0 44 L11 36 L19 44 L22 4 Z', { x: 10, y: 46, fill: r[0], stroke: '#18181B', strokeWeight: 1.8 })
  vec(g, 'M12 0 L22 44 L11 36 L3 44 L0 4 Z', { x: 32, y: 46, fill: r[0], stroke: '#18181B', strokeWeight: 1.8 })
  mk('star', g, { name: 'rosette', x: 2, y: 2, w: 60, h: 60, pointCount: 16, innerRadius: 0.86, fill: r[0], stroke: '#18181B', strokeWeight: 1.8 })
  ell(g, { x: 13, y: 13, w: 38, h: 38, fill: r[1], stroke: '#18181B', strokeWeight: 1.8 })
  tx(g, r[2], { ...Mo(10, 'Bold', '0%'), fill: '#18181B', x: 22, y: 26 })
}
function awards(ctx, screen, preview) {
  const list = preview ? AWARDS.slice(0, 2) : AWARDS
  const s = section(screen, `Awards${preview ? ' preview' : ''} [BLK_05] · Showcase.tsx Awards()`, preview ? 96 : 64, preview ? 96 : 64)
  sectionLabel(ctx, s, 'BLK_05', 'Awards', 'pinned to the wall of fame')
  doodle(ctx, s, STAR, 1152 - 64 - 56, 80, 56, '#EAB308B3', 12)
  doodle(ctx, s, STAR, 1152 - 144 - 32, 144, 32, '#EAB30899', -12)
  chipProp(ctx, s, 1152 - 48 - 96, 80, 'AWD-04')
  const g = fr(s, 'award cards', { layout: 'horizontal', wrap: true, gap: 32, crossGap: 48, sizingH: 'fill', sizingV: 'hug' })
  list.forEach((a, i) => {
    const c = fr(g, 'Award · ' + a.title, { w: 532, h: 100, layout: 'horizontal', gap: 20, padding: [24, 24, 24, 16], ...paperProps(ctx), rotation: rot(ctx, [-0.7, 0.6, 0.5, -0.6][i % 4]) })
    brackets(ctx, c, 532, 100)
    pin(ctx, c, ['yellow', 'blue', 'green', 'red'][i % 4], 16, 36, -8)
    const rw = fr(c, 'rosette wrap', { layout: 'vertical', padding: [ctx.dig ? 0 : 0, 0, 0, 0], sizingH: 'hug', sizingV: 'hug' })
    rosette(ctx, rw, a.place)
    const col = fr(c, 'text', { layout: 'vertical', gap: 6, padding: [0, 56, 0, 0], sizingH: 'fill', sizingV: 'hug' })
    tx(col, `${a.year} · ${a.org.toUpperCase()}`, { ...Mo(11), fill: INK2, sizingH: 'fill', textAutoResize: 'height' })
    tx(col, a.title, { ...D(20, 'Bold', '-3%', '120%'), fill: INK, sizingH: 'fill', textAutoResize: 'height' })
    tx(col, a.detail, { ...D(15, 'Regular', '0%', '160%'), fill: INK2, sizingH: 'fill', textAutoResize: 'height' })
    const st = fr(c, 'place stamp', { x: 532 - 20 - 96, y: 20, layout: 'horizontal', padding: [2, 8, 2, 8], sizingH: 'hug', sizingV: 'hug', stroke: ORANGE, strokeWeight: ctx.dig ? 1 : 3, strokeAlign: 'inside', abs: true, constraints: { horizontal: 'right', vertical: 'top' }, rotation: rot(ctx, [8, -6, 10, -8][i % 4]) })
    tx(st, a.place, { ...Mo(11, 'Bold'), fill: ORANGE })
    set(c, { sizingV: 'hug' })
  })
  if (preview) explore(ctx, s, list.length, AWARDS.length, 'awards')
}
function certificates(ctx, screen, preview) {
  const list = preview ? CERTIFICATES.slice(0, 3) : CERTIFICATES
  const s = section(screen, `Certificates${preview ? ' preview' : ''} [BLK_06] · Showcase.tsx Certificates()`, preview ? 96 : 64, preview ? 96 : 64)
  sectionLabel(ctx, s, 'BLK_06', 'Certificates', 'all verifiable, click to check')
  coffee(ctx, s, 1152 - 40 - 112, 56, 112)
  circuit(ctx, s, 1152 + 144 - 192, 16, 192, 288, true)
  const g = fr(s, 'certificate cards', { layout: 'horizontal', wrap: true, gap: 32, crossGap: 48, sizingH: 'fill', sizingV: 'hug' })
  const TAPES = ['washi-blue', 'washi-green', 'washi-red', 'masking']
  list.forEach((c, i) => {
    const card = fr(g, 'Certificate · ' + c.title, { w: 344, h: 100, layout: 'vertical', padding: 8, ...paperProps(ctx), rotation: rot(ctx, [-0.6, 0.5, -0.3][i % 3]) })
    brackets(ctx, card, 344, 100)
    tape(ctx, card, TAPES[i % 4], -20, -12, -32, 80)
    tape(ctx, card, TAPES[i % 4], 344 - 60, -12, 32, 80, { horizontal: 'right', vertical: 'top' })
    const inner = fr(card, 'double border', { layout: 'vertical', gap: 0, padding: 20, sizingH: 'fill', sizingV: 'hug', stroke: ctx.dig ? '#7DD3FC40' : '#18181B80', strokeWeight: 3, strokeAlign: 'inside' })
    const top = fr(inner, 'top', { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'min', sizingH: 'fill', sizingV: 'hug' })
    tx(top, 'CERTIFICATE OF\nCOMPLETION', { ...Mo(10, 'Regular', '20%'), fill: INK2 })
    const seal = fr(top, 'seal', { w: 56, h: 56, cornerRadius: 28, layout: 'horizontal', mainAlign: 'center', crossAlign: 'center', stroke: GREEN, strokeWeight: 3, strokeAlign: 'inside', rotation: rot(ctx, -10) })
    tx(seal, c.seal, { ...Mo(11, 'Bold', '0%'), fill: GREEN })
    spacer(inner, 12)
    tx(inner, c.title, { ...D(18, 'Bold', '-2%', '135%'), fill: INK, sizingH: 'fill', textAutoResize: 'height' })
    spacer(inner, 4)
    tx(inner, c.issuer, { ...D(14, 'Medium', '0%'), fill: BLUE })
    spacer(inner, 20)
    ;[['ISSUED', c.issued], ['ID', c.credentialId]].forEach(([a, b], j) => {
      const r = fr(inner, a, { layout: 'horizontal', mainAlign: 'spaceBetween', sizingH: 'fill', sizingV: 'hug', padding: [0, 0, j ? 0 : 6, 0], ...(j ? {} : { stroke: LINE(ctx), strokeBottomWeight: 1, strokeTopWeight: 0, strokeLeftWeight: 0, strokeRightWeight: 0 }) })
      tx(r, a, { ...Mo(11, 'Regular', '0%'), fill: INK2 }); tx(r, b, { ...Mo(11, 'Regular', '0%'), fill: INK })
      if (!j) spacer(inner, 6)
    })
    spacer(inner, 20)
    const ft = fr(inner, 'footer', { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'max', sizingH: 'fill', sizingV: 'hug' })
    tx(ft, '✓ VERIFY', { ...Mo(11, 'Medium', '5%'), fill: GREEN, textDecoration: 'underline' })
    tx(ft, hs(ctx, `signed ~ ${PROFILE.initials}`), { ...hand(ctx, 20), fill: INK2 })
    set(card, { sizingV: 'hug' })
  })
  if (preview) explore(ctx, s, list.length, CERTIFICATES.length, 'certificates')
}
function experience(ctx, screen, preview) {
  const list = preview ? LOG.slice(0, 2) : LOG
  const s = section(screen, `Experience${preview ? ' preview' : ''} [BLK_07] · Sections.tsx Experience()`, preview ? 96 : 64, preview ? 96 : 64)
  const g = fr(s, 'grid 1fr 2fr', { layout: 'horizontal', gap: 48, sizingH: 'fill', sizingV: 'hug', crossAlign: 'min' })
  const L = fr(g, 'left', { w: 355, layout: 'vertical', sizingV: 'hug' })
  sectionLabel(ctx, L, 'BLK_07', 'Experience')
  doodle(ctx, L, SPIRAL, 0, 120, 80)
  circuit(ctx, L, 0, 150, 160, 224)
  if (!ctx.dig) spacer(L, 100); else spacer(L, 240)
  tx(L, "Where I've worked, newest entry first. Full CV on request.", { ...D(16, 'Regular', '0%', '150%'), fill: INK2, w: 320, textAutoResize: 'height' })
  const nb = fr(g, 'Notebook page (torn bottom edge)', { w: 709, h: 100, layout: 'vertical', gap: 32, padding: [32, 24, 64, 80], clip: !ctx.dig, ...(ctx.dig ? paperProps(ctx) : { fill: SURF, stroke: INK, strokeWeight: 2, strokeAlign: 'inside', effects: [sh(4, 4)] }) })
  brackets(ctx, nb, 709, 100)
  if (!ctx.dig) {
    ruled(nb, { w: 709, n: 20, step: 32, start: 31, color: V('rule/blue') })
    rect(nb, { name: 'red margin', x: 52, y: 0, w: 2, h: 700, fill: V('rule/red'), abs: true })
    ;[0, 1, 2].forEach((i) => ell(nb, { name: 'punch hole', x: 16, y: 60 + i * (preview ? 110 : 150), w: 16, h: 16, fill: CANVAS, stroke: '#18181B80', strokeWeight: 2, abs: true }))
  }
  list.forEach((l) => {
    const e = fr(nb, 'entry · ' + l.when, { layout: 'vertical', sizingH: 'fill', sizingV: 'hug' })
    tx(e, '✓', { ...Mo(18, 'Bold'), fill: RED, x: -28, y: 6, abs: true })
    tx(e, l.when, { ...Mo(12, 'Regular', '10%', ), fill: INK2, lineHeight: 32 })
    const t = `${l.what} @ ${l.where}`
    const tn = tx(e, t, { ...D(20, 'Bold', '-2%'), lineHeight: 32, fill: INK, sizingH: 'fill', textAutoResize: 'height' })
    cmd('text.style', { id: ref(tn), start: l.what.length + 1, end: t.length, fontSize: 15, fontStyle: 'Medium', textFills: ['#2563EB'] })
    tx(e, hs(ctx, l.detail), { ...hand(ctx, 24), fill: INK2, lineHeight: 32, sizingH: 'fill', textAutoResize: 'height' })
  })
  set(nb, { sizingV: 'hug' })
  if (!ctx.dig) {
    const zz = Array.from({ length: 40 }, (_, i) => `L${i * 18 + 9} 0 L${(i + 1) * 18} 10`).join(' ')
    vec(nb, `M0 10 ${zz} L720 10 Z`, { name: 'torn edge', x: 0, y: 90, fill: CANVAS, abs: true, constraints: { horizontal: 'left', vertical: 'bottom' } })
  }
  if (preview) explore(ctx, s, list.length, LOG.length, 'experience')
}
function contact(ctx, screen) {
  const s = section(screen, 'Contact · airmail envelope [BLK_08] · Sections.tsx Contact()', 96, 96)
  if (ctx.dig) { const r = fr(s, 'neon row', { layout: 'horizontal', mainAlign: 'max', sizingH: 'fill', sizingV: 'hug', padding: [0, 24, 56, 0] }); neon(ctx, r, "let's build", '#22D3EE') }
  const env = fr(s, 'Airmail envelope', { w: 1112, h: 700, layout: 'vertical', padding: ctx.dig ? 0 : 10, clip: false, ...(ctx.dig ? paperProps(ctx) : { fill: '#FFFFFF', stroke: INK, strokeWeight: 2, strokeAlign: 'inside', effects: [sh(4, 4)] }) })
  brackets(ctx, env, 1112, 700)
  if (!ctx.dig) {
    const st = fr(env, 'airmail stripes', { x: 2, y: 2, w: 1108, h: 696, clip: true, abs: true, constraints: { horizontal: 'leftRight', vertical: 'topBottom' } })
    for (let i = 0; i < 150; i++) rect(st, { name: 'stripe', x: -2400 + i * 34, y: -100, w: 20, h: 2600, fill: i % 2 ? '#2563EB' : '#E11D48', rotation: 45 })
  }
  coffee(ctx, env, -48, -56, 128)
  const inner = fr(env, 'letter', { layout: 'vertical', padding: [128, 56, 56, 56], sizingH: 'fill', sizingV: 'hug', fill: SURF, ...(ctx.dig ? {} : { stroke: INK, strokeWeight: 2, strokeAlign: 'inside' }) })
  if (!ctx.dig) vec(inner, 'M0 0 L544 112 L1088 0', { name: 'envelope flap', x: 0, y: 0, stroke: INK2, strokeWeight: 1.5, abs: true })
  tx(inner, '[BLK_08] · PAR AVION · AIRMAIL', { ...Mo(12), fill: INK2, x: 56, y: 24, abs: true })
  const ps = fr(inner, 'Postage stamp (portrait)', { x: 1092 - 40 - 104, y: 28, w: 104, h: 128, layout: 'vertical', padding: 6, abs: true, constraints: { horizontal: 'right', vertical: 'top' }, rotation: rot(ctx, 3), ...(ctx.dig ? { stroke: '#7DD3FC80', strokeWeight: 1 } : { fill: '#FDFBF7', stroke: '#18181B40', strokeWeight: 1, dashes: [3, 3], effects: [sh(2, 3, '#18181B59')] }) })
  const pin2 = fr(ps, 'inner', { layout: 'vertical', padding: 4, gap: 4, sizingH: 'fill', sizingV: 'fill', fill: ctx.dig ? '#00000000' : '#FFFFFF', stroke: ctx.dig ? '#00000000' : '#18181B66', strokeWeight: 1 })
  photo(ctx, pin2, 84, 80)
  tx(pin2, 'WORKSHOP POST · 25¢', { ...Mo(6, 'Bold', '5%'), fill: ctx.dig ? INK2 : '#18181B', sizingH: 'fill', textAlign: 'center' })
  if (!ctx.dig) {
    const pm = fr(inner, 'postmark', { x: 1092 - 40 - 104 - 56, y: 76, w: 88, h: 88, cornerRadius: 44, layout: 'horizontal', mainAlign: 'center', crossAlign: 'center', stroke: '#E11D48B3', strokeWeight: 2, rotation: 12, abs: true, constraints: { horizontal: 'right', vertical: 'top' } })
    tx(pm, `${PROFILE.location.split(',')[0].toUpperCase()}\n2025`, { ...Mo(9, 'Bold', '0%'), fill: '#E11D48CC', textAlign: 'center' })
  }
  const to = tx(inner, `TO: you, with a project in mind\nFROM: ${PROFILE.name}`, { ...Mo(12, 'Regular', '5%'), fill: INK2, lineHeight: 30 })
  if (!ctx.dig) {
    const t = `TO: you, with a project in mind\nFROM: ${PROFILE.name}`
    cmd('text.style', { id: ref(to), start: 4, end: t.indexOf('\n'), fontFamily: CV, fontStyle: 'Regular', fontSize: 24, letterSpacing: 0, textFills: ['#18181B'] })
    cmd('text.style', { id: ref(to), start: t.indexOf('FROM: ') + 6, end: t.length, fontFamily: CV, fontStyle: 'Regular', fontSize: 24, letterSpacing: 0, textFills: ['#18181B'] })
  }
  spacer(inner, 24)
  const hd = "Got a messy whiteboard? Let's turn it into a blueprint."
  const h = tx(inner, hd, { ...D(60, 'Bold', '-3%', '102%'), fill: INK, w: 768, textAutoResize: 'height' })
  cmd('text.style', { id: ref(h), start: hd.indexOf('blueprint'), end: hd.length, textFills: ['#2563EB'] })
  spacer(inner, 20)
  tx(inner, "Tell me what you're building. I reply within two working days, with honest questions before any quote.", { ...D(17, 'Regular', '0%', '150%'), fill: INK2, w: 576, textAutoResize: 'height' })
  spacer(inner, 36)
  const b = fr(inner, 'CTAs', { layout: 'horizontal', gap: 16, sizingH: 'hug', sizingV: 'hug' })
  btn(ctx, b, '✉ ' + PROFILE.email, 'primary')
  btn(ctx, b, 'Leave a sticky note', 'sticky', '(N)')
  spacer(inner, 40)
  const so = fr(inner, 'socials', { layout: 'horizontal', gap: 24, sizingH: 'hug', sizingV: 'hug' })
  PROFILE.socials.forEach((x) => tx(so, x.label.toUpperCase() + ' ↗', { ...Mo(12, 'Regular', '5%'), fill: INK, textDecoration: 'underline' }))
  if (!ctx.dig) tx(inner, "coffee's on me", { fontFamily: CV, fontStyle: 'Regular', fontSize: 30, fill: RED, x: 1092 - 40 - 200, y: 500, rotation: 4, abs: true, constraints: { horizontal: 'right', vertical: 'bottom' } })
  set(env, { sizingV: 'hug' })
  tape(ctx, env, 'masking', 508, 700 - 14, 2, 96, { horizontal: 'center', vertical: 'bottom' })
}
function schematics(ctx, screen) {
  const s = section(screen, 'Projects (full) [BLK_03] · Sections.tsx Schematics()', 64, 64)
  sectionLabel(ctx, s, 'BLK_03', 'Projects', 'pulled from the filing cabinet')
  const list = fr(s, 'schematics', { layout: 'vertical', gap: 64, sizingH: 'fill', sizingV: 'hug' })
  PROJECTS.forEach((p, i) => schematicCard(ctx, list, p, i, i === 1 ? 'spec' : 'diagram'))
  sideProjects(ctx, s)
}
const KIND = { io: [CANVAS, INK], human: [SURF, INK], ai: [BLUE, '#FFFFFF'], store: [SY, '#18181B'] }
function schematicCard(ctx, p, pr, i, view) {
  const a = fr(p, `Schematic · ${pr.id} ${pr.name} (${view === 'spec' ? 'ARCHITECTURE SPEC view' : 'VISUAL BLOCK DIAGRAM view'})`, { layout: 'vertical', padding: [36, 0, 0, 0], sizingH: 'fill', sizingV: 'hug' })
  const tab = fr(a, 'folder tab', { x: 24, y: 0, h: 38, layout: 'horizontal', gap: 8, crossAlign: 'center', padding: [0, 20, 0, 20], sizingH: 'hug', abs: true, ...folderTab(ctx) })
  tx(tab, pr.id, { ...Mo(12, 'Bold'), fill: ctx.dig ? INK2 : INK })
  tx(tab, hs(ctx, pr.name.toLowerCase()), { ...hand(ctx, 18), fill: ctx.dig ? INK2 : INK })
  if (!ctx.dig) fr(a, 'second tab', { x: 1112 - 40 - 112, y: 12, w: 112, h: 28, opacity: 0.7, abs: true, ...folderTab(ctx) })
  const f = fr(a, 'folder', { layout: 'vertical', padding: 16, sizingH: 'fill', sizingV: 'hug', ...paperProps(ctx, { fill: V('desk/manila') }) })
  const sheet = fr(f, 'sheet', { w: 1078, h: 100, layout: 'vertical', padding: 32, sizingH: 'fill', fill: ctx.dig ? '#00000000' : SURF, stroke: ctx.dig ? '#7DD3FC2E' : INK, strokeWeight: ctx.dig ? 1 : 2, strokeAlign: 'inside' })
  ;[[6, 6, 'left', 'top'], [1078 - 30, 6, 'right', 'top'], [6, 80, 'left', 'bottom'], [1078 - 30, 80, 'right', 'bottom']].forEach(([x, y, h, v]) => tx(sheet, '[+]', { ...Mo(11, 'Regular', '0%'), fill: INK2, x, y, abs: true, constraints: { horizontal: h, vertical: v } }))
  if (!ctx.dig) {
    const fast = i % 3
    if (fast === 0) { const pc = fr(sheet, 'paper clip', { x: 1078 - 90, y: -24, w: 26, h: 72, abs: true, rotation: -8, constraints: { horizontal: 'right', vertical: 'top' } }); vec(pc, 'M13 8 V50 a4.5 4.5 0 0 1 -9 0 V12 a6.5 6.5 0 0 1 13 0', { x: 4, y: 2, stroke: '#18181B', strokeWeight: 4.5, strokeCap: 'round' }) }
    if (fast === 1) binderClip(ctx, sheet, 507, -32)
    if (fast === 2) { tape(ctx, sheet, 'duct', 48, -12, -3); tape(ctx, sheet, 'duct', 1078 - 144, -12, 3, 96, { horizontal: 'right', vertical: 'top' }) }
  }
  const hd = fr(sheet, 'header', { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'min', sizingH: 'fill', sizingV: 'hug' })
  const hl = fr(hd, 'title', { layout: 'vertical', gap: 4, sizingH: 'hug', sizingV: 'hug' })
  tx(hl, `[${pr.id}] · ${pr.year} · ${pr.role}`, { ...Mo(12), fill: INK2 })
  tx(hl, pr.name, { ...D(30, 'Bold', '-3%'), fill: INK })
  const hr = fr(hd, 'status + view toggle', { layout: 'horizontal', gap: 12, crossAlign: 'center', sizingH: 'hug', sizingV: 'hug' })
  tag(ctx, hr, '● ' + pr.status, pr.status === 'DEPLOYED' ? 'green' : 'blue')
  const tl = fr(hr, 'tablist', { layout: 'horizontal', sizingH: 'hug', sizingV: 'hug', stroke: INK, strokeWeight: 2, strokeAlign: 'inside' })
  ;[['diagram', 'VISUAL BLOCK DIAGRAM'], ['spec', 'ARCHITECTURE SPEC']].forEach(([v, l]) => {
    const t = fr(tl, 'tab · ' + l, { layout: 'horizontal', padding: [6, 12, 6, 12], sizingH: 'hug', sizingV: 'hug', fill: view === v ? INK : '#00000000' })
    tx(t, l, { ...Mo(11, 'Regular', '5%'), fill: view === v ? CANVAS : INK })
  })
  spacer(sheet, 24)
  const body = fr(sheet, 'body', { layout: 'horizontal', gap: 32, sizingH: 'fill', sizingV: 'hug' })
  const L = fr(body, 'summary', { w: 300, layout: 'vertical', gap: 16, sizingV: 'hug' })
  tx(L, pr.summary, { ...D(15, 'Regular', '0%', '162%'), fill: INK2, sizingH: 'fill', textAutoResize: 'height' })
  outcome(ctx, L, pr.outcome, 15)
  const st = fr(L, 'stack', { layout: 'horizontal', wrap: true, gap: 6, crossGap: 6, sizingH: 'fill', sizingV: 'hug' })
  pr.stack.forEach((x) => tag(ctx, st, x))
  const R = fr(body, 'view', { layout: 'vertical', gap: 24, sizingH: 'fill', sizingV: 'hug' })
  if (view === 'diagram') {
    const d = fr(R, 'Block diagram', { layout: 'horizontal', crossAlign: 'center', sizingH: 'fill', sizingV: 'hug', minHeight: 150 })
    pr.blocks.forEach((b, j) => {
      if (j) tx(d, 'O──▶', { ...Mo(12, 'Regular', '0%'), fill: INK2 })
      const [bg, fg] = KIND[b.kind]
      const bl = fr(d, `BLK_0${j + 1} · ${b.label} (${b.kind})`, { layout: 'vertical', gap: 4, padding: 12, sizingH: 'fill', sizingV: 'hug', fill: bg, stroke: INK, strokeWeight: 2, strokeAlign: 'inside', effects: ctx.dig ? [] : [sh(3, 3)] })
      tx(bl, `BLK_${String(j + 1).padStart(2, '0')}${b.kind === 'ai' ? ' · AI' : ''}`, { ...Mo(10), fill: fg, opacity: 0.7 })
      tx(bl, (b.kind === 'ai' ? '✦ ' : '') + b.label, { ...D(14, 'Bold', '0%', '120%'), fill: fg, sizingH: 'fill', textAutoResize: 'height' })
      tx(bl, b.sub, { ...D(12, 'Regular', '0%', '130%'), fill: fg, opacity: 0.75, sizingH: 'fill', textAutoResize: 'height' })
    })
  } else {
    const sp = fr(R, 'Architecture spec', { layout: 'horizontal', gap: 24, sizingH: 'fill', sizingV: 'hug', minHeight: 150 })
    const dl = fr(sp, 'spec table', { layout: 'vertical', sizingH: 'fill', sizingV: 'hug', stroke: INK, strokeWeight: 2, strokeAlign: 'inside' })
    pr.spec.forEach(([kk, vv], j) => {
      const r = fr(dl, 'row · ' + kk, { layout: 'horizontal', gap: 12, padding: [8, 12, 8, 12], sizingH: 'fill', sizingV: 'hug', ...(j ? { stroke: '#18181B33', strokeTopWeight: 2, strokeBottomWeight: 0, strokeLeftWeight: 0, strokeRightWeight: 0, dashes: [6, 4] } : {}) })
      tx(r, kk.toUpperCase(), { ...Mo(13, 'Regular', '0%'), fill: INK2, w: 120 })
      tx(r, vv, { ...Mo(13, 'Regular', '0%'), fill: INK, sizingH: 'fill', textAutoResize: 'height' })
    })
    const ports = fr(sp, 'ports', { w: 230, layout: 'vertical', gap: 6, sizingV: 'hug' })
    tx(ports, 'PORTS', { ...Mo(11), fill: INK2 })
    pr.ports.forEach((x) => { const r = fr(ports, 'port', { layout: 'horizontal', gap: 8, sizingH: 'hug', sizingV: 'hug' }); tx(r, 'O──▶', { ...Mo(13, 'Regular', '0%'), fill: BLUE }); tx(r, x, { ...Mo(13, 'Regular', '0%'), fill: INK }) })
  }
  const nr = fr(R, 'note + CTA', { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'center', sizingH: 'fill', sizingV: 'hug' })
  tx(nr, hs(ctx, pr.note), { ...hand(ctx, 24), fill: RED, rotation: rot(ctx, i % 2 ? 1 : -1) })
  tx(nr, 'REQUEST CASE STUDY ↗', { ...Mo(12, 'Medium', '0%'), fill: INK, textDecoration: 'underline' })
  set(sheet, { sizingV: 'hug' })
}
function sideProjects(ctx, s) {
  spacer(s, 112)
  const h = fr(s, 'From the sketchbook (side projects) · Showcase.tsx SideProjects()', { layout: 'horizontal', gap: 24, crossAlign: 'max', sizingH: 'fill', sizingV: 'hug' })
  tx(h, 'From the sketchbook', { ...D(30, 'Bold', '-3%'), fill: INK })
  tx(h, hs(ctx, 'smaller builds & experiments'), { ...hand(ctx, 24), fill: RED, rotation: rot(ctx, -1) })
  spacer(s, 40)
  const g = fr(s, 'index cards', { layout: 'horizontal', wrap: true, gap: 28, crossGap: 40, sizingH: 'fill', sizingV: 'hug' })
  const pins = ['blue', 'red', 'green', 'yellow', 'orange', 'black']
  SIDE_PROJECTS.forEach((p, i) => {
    const c = fr(g, `Index card · ${p.id} ${p.name}`, { w: 348, h: 100, layout: 'vertical', padding: [12, 20, 20, 20], ...paperProps(ctx, { s: 3 }) })
    if (!ctx.dig) { const rb = rulesBox(c, 348, 100); rect(rb, { name: 'red header rule', x: 0, y: 38, w: 348, h: 2, fill: V('rule/red') }); ruled(rb, { w: 348, n: 10, step: 24, start: 63, color: V('rule/blue') }) }
    brackets(ctx, c, 352, 100)
    pin(ctx, c, pins[i % 6], 16, 168, -8, { horizontal: 'center', vertical: 'top' })
    const r = fr(c, 'id row', { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'center', h: 26, sizingH: 'fill' })
    tx(r, p.id, { ...Mo(11), fill: INK2 }); tx(r, p.year, { ...Mo(11), fill: INK2 })
    spacer(c, 12)
    tx(c, p.name, { ...D(20, 'Bold', '-3%', '120%'), fill: INK })
    spacer(c, 4)
    tx(c, hs(ctx, p.desc), { ...hand(ctx, 22), fill: INK2, sizingH: 'fill', textAutoResize: 'height', lineHeight: '110%' })
    spacer(c, 16)
    const ft = fr(c, 'footer', { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'center', sizingH: 'fill', sizingV: 'hug' })
    const tg = fr(ft, 'tags', { layout: 'horizontal', gap: 6, sizingH: 'hug', sizingV: 'hug' })
    p.tags.forEach((t) => tag(ctx, tg, t))
    const ic = fr(ft, 'links', { layout: 'horizontal', gap: 4, sizingH: 'hug', sizingV: 'hug' })
    ;[p.code && '</>', p.live && '↗'].filter(Boolean).forEach((l) => { const b = fr(ic, l === '</>' ? 'source code' : 'live site', { w: 32, h: 32, layout: 'horizontal', mainAlign: 'center', crossAlign: 'center', fill: SURF, stroke: INK, strokeWeight: 2, strokeAlign: 'inside' }); tx(b, l, { ...Mo(11, 'Bold', '0%'), fill: INK }) })
    set(c, { sizingV: 'hug' })
  })
}

/* ------------------------------------------------------------------ screens */
function hybridZone(screen, build) {
  spacer(screen, 24)
  const z = fr(screen, 'Hybrid digital zone (data-zone=digital)', { w: 1440, layout: 'vertical', crossAlign: 'center', padding: [20, 0, 20, 0], sizingV: 'hug', fill: CANVAS, clip: true })
  cmd('variable.setMode', { ids: [ref(z)], collection: 'Theme', mode: 'Blueprint' })
  ruled(z, { w: 1440, n: 160, step: 22, color: '#7DD3FC14' })
  ruled(z, { n: 66, step: 22, color: '#7DD3FC14', vertical: true, len: 3600 })
  const zz = (down) => Array.from({ length: 72 }, (_, i) => `L${1440 - i * 20 - 10} ${down ? 12 : 0} L${1440 - (i + 1) * 20} ${down ? 0 : 12}`).join(' ')
  vec(z, `M0 0 L1440 0 ${zz(true)} Z`, { name: 'torn paper edge (top)', x: 0, y: -1, fill: '#FAF8F5', abs: true })
  tx(z, '// SCREEN MODE · ENGINEERING', { ...Mo(10, 'Regular', '25%'), fill: INK2, x: 1440 - 20 - 230, y: 22, abs: true, constraints: { horizontal: 'right', vertical: 'top' } })
  build(z)
  vec(z, `M0 12 ${Array.from({ length: 72 }, (_, i) => `L${i * 20 + 10} 0 L${(i + 1) * 20} 12`).join(' ')} L1440 12 Z`, { name: 'torn paper edge (bottom)', x: 0, y: 0, fill: '#FAF8F5', abs: true })
  spacer(screen, 24)
  return z
}
let screenX = 0
function screen(name, mode, path, build) {
  const sc = fr(null, name, { x: screenX, y: 0, w: 1440, h: 120, layout: 'vertical', crossAlign: 'center', fill: CANVAS, clip: true })
  if (mode === 'digital') cmd('variable.setMode', { ids: [ref(sc)], collection: 'Theme', mode: 'Blueprint' })
  const ctx = { dig: mode === 'digital' }
  header(sc, mode, path)
  build(sc, ctx)
  footer(ctx, sc)
  dock(ctx, sc, { x: 720 - 230, y: 120 - 72, abs: true, constraints: { horizontal: 'center', vertical: 'bottom' } })
  coords(ctx, sc, { x: 20, y: 120 - 52, abs: true, constraints: { horizontal: 'left', vertical: 'bottom' } })
  set(sc, { sizingV: 'hug' })
  screenX += 1640
  return sc
}
function overview(name, mode) {
  return screen(name, mode, '/', (sc, ctx) => {
    intro(ctx, sc)
    journey(ctx, sc)
    const eng = (p, c) => { processSection(c, p); projectsPreview(c, p); skillsPreview(c, p) }
    if (mode === 'hybrid') hybridZone(sc, (z) => eng(z, { dig: true }))
    else eng(sc, ctx)
    awards(ctx, sc, true)
    certificates(ctx, sc, true)
    experience(ctx, sc, true)
    contact(ctx, sc)
  })
}

/* ------------------------------------------------------------------ doc pages */
function label(p, s, x, y, size = 14, o = {}) { return tx(p, s, { ...Mo(size), fill: '#52525B', x, y, ...o }) }
function board(name, x, y, w, h, fill = '#FFFFFF') { return fr(null, name, { x, y, w, h, fill, stroke: '#18181B', strokeWeight: 2, strokeAlign: 'inside', effects: [sh(6, 6)] }) }

function coverPage() {
  const c = board('Cover', 0, 0, 1600, 900, '#FAF8F5')
  for (let i = 0; i < 72; i++) for (let j = 0; j < 40; j++) if ((i + j) % 2 === 0) ell(c, { name: 'dot', x: i * 22 + 10, y: j * 22 + 10, w: 2.4, h: 2.4, fill: '#D4D0C8' })
  const t = fr(c, 'tape', { x: 120, y: 120, layout: 'horizontal', padding: [6, 14, 6, 14], sizingH: 'hug', sizingV: 'hug', fill: '#F0E2B4D1', rotation: 2 })
  tx(t, '[SHEET_00] · FIGCRAFT MAP OF THE LIVE SITE', { ...Mo(14), fill: '#3F3F46' })
  tx(c, 'Portfolio Workshop', { ...D(120, 'Bold', '-4%', '95%'), fill: '#18181B', x: 120, y: 180 })
  rect(c, { name: 'marker underline', x: 120, y: 260, w: 1060, h: 40, fill: '#EA580C61' })
  tx(c, 'Digital Whiteboard & Paper Engineering Workshop', { ...D(36, 'Medium', '-2%'), fill: '#18181B', x: 120, y: 330 })
  tx(c, 'mapped from the React code, ready to keep designing', { fontFamily: CV, fontStyle: 'Regular', fontSize: 40, fill: '#E11D48', x: 120, y: 390, rotation: 2 })
  const pages = [
    ['00', 'Cover & Sitemap', 'Routes, sections, global overlays, code map'],
    ['01', 'Design Tokens', 'Theme variables (Paper / Blueprint modes), type, effects, backgrounds'],
    ['02', 'Components', 'Buttons, tags, notes, nav, dock, schematic blocks, props, loader'],
    ['03', 'Screens · Paper', 'Overview, Projects, Skills, Credentials, Experience (1440 px)'],
    ['04', 'Screens · Digital', 'Overview + Projects in Digital mode, Overview in Hybrid mode'],
  ]
  pages.forEach(([n, a, b], i) => {
    const r = fr(c, 'page ' + n, { x: 120, y: 500 + i * 62, w: 1100, h: 50, layout: 'horizontal', gap: 20, crossAlign: 'center', padding: [0, 16, 0, 16], fill: '#FFFFFF', stroke: '#18181B', strokeWeight: 2, effects: [sh(3, 3)] })
    tx(r, n, { ...Mo(16, 'Bold'), fill: '#2563EB' }); tx(r, a, { ...D(20, 'Bold', '-2%'), fill: '#18181B' }); tx(r, b, { ...D(15, 'Regular', '0%'), fill: '#52525B' })
  })
  const n = fr(c, 'sticky', { x: 1260, y: 520, w: 240, layout: 'vertical', padding: 16, sizingV: 'hug', fill: '#FEF08A', stroke: '#18181B', strokeWeight: 2, effects: [sh(4, 4)], rotation: -3 })
  tx(n, 'Source of truth is still the code: src/ + Design.md. Variables here mirror src/index.css.', { fontFamily: CV, fontStyle: 'Regular', fontSize: 24, fill: '#18181B', w: 208, textAutoResize: 'height', lineHeight: '115%' })
}
function routeBox(p, x, y, w, title, route, rows, accent) {
  const b = fr(p, `route ${route}`, { x, y, w, layout: 'vertical', sizingV: 'hug', fill: '#FFFFFF', stroke: '#18181B', strokeWeight: 2, strokeAlign: 'inside', effects: [sh(4, 4)] })
  const h = fr(b, 'head', { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'center', padding: [12, 16, 12, 16], sizingH: 'fill', sizingV: 'hug', fill: accent })
  tx(h, title, { ...D(22, 'Bold', '-2%'), fill: '#18181B' }); tx(h, '#' + route, { ...Mo(13, 'Bold'), fill: '#18181B' })
  rows.forEach(([a, bb, cc], i) => {
    const r = fr(b, 'section ' + a, { layout: 'horizontal', gap: 10, padding: [8, 16, 8, 16], sizingH: 'fill', sizingV: 'hug', stroke: '#18181B26', strokeTopWeight: 1, strokeBottomWeight: 0, strokeLeftWeight: 0, strokeRightWeight: 0, fill: cc ? '#DBEAFE' : '#FFFFFF00' })
    tx(r, a, { ...Mo(11, 'Bold', '0%'), fill: '#2563EB', w: 92 }); tx(r, bb, { ...D(14, 'Medium', '0%'), fill: '#18181B', sizingH: 'fill', textAutoResize: 'height' })
  })
  return b
}
function sitemapPage() {
  const s = board('Sitemap · hash routes (src/router.tsx)', 0, 1000, 1600, 1140, '#FAF8F5')
  tx(s, 'Sitemap', { ...D(56, 'Bold', '-3%'), fill: '#18181B', x: 60, y: 48 })
  tx(s, 'Hash router: works on any static host. Every page change plays the loader (1.15 s) and clears ink. Blue rows sit in the digital zone in Hybrid mode.', { ...D(16, 'Regular', '0%', '150%'), fill: '#52525B', x: 60, y: 120, w: 1000, textAutoResize: 'height' })
  routeBox(s, 60, 200, 520, 'Overview', '/', [
    ['BLK_01', 'Intro / About · quick facts · polaroid'], ['BOARD_01', 'My journey so far (cork board)'],
    ['BLK_02', 'The workbench (sketchbook)', 1], ['BLK_03', 'Projects preview · 3 folders', 1], ['BLK_04', 'Skills preview · top 8', 1],
    ['BLK_05', 'Awards preview · 2'], ['BLK_06', 'Certificates preview · 3'], ['BLK_07', 'Experience preview · 2'], ['BLK_08', 'Contact (#contact)'],
  ], '#FEF08A')
  const pages = [
    ['Projects', '/projects', [['BLK_03', 'All schematics (manila folders)', 1], ['—', 'From the sketchbook · side projects', 1]], '#ECD29E', 200],
    ['Skills', '/skills', [['BLK_04', 'Skill groups (graph sheets)', 1], ['—', 'Soft skills (draggable stickies)', 1]], '#DBEAFE', 430],
    ['Credentials', '/credentials', [['BLK_05', 'All awards'], ['BLK_06', 'All certificates']], '#CFA877', 660],
    ['Experience', '/experience', [['BLK_07', 'Full experience log']], '#FED7AA', 890],
  ]
  pages.forEach(([t, r, rows, acc, y]) => {
    routeBox(s, 880, y, 440, t, r, [['BACK', '← OVERVIEW bar'], ...rows, ['OUTRO', "Page outro · Get in touch → /#contact"]], acc)
    vec(s, `M0 0 H120 V${y + 30 - 300} H240`, { name: `link → ${r}`, x: 600, y: 300, stroke: '#E11D48', strokeWeight: 2.5, dashes: [8, 6] })
    vec(s, 'M0 0 L14 7 L0 14 Z', { name: 'arrow head', x: 852, y: y + 23, fill: '#E11D48' })
  })
  tx(s, 'Explore all … / OPEN SCHEMATIC / nav notes', { fontFamily: CV, fontStyle: 'Regular', fontSize: 26, fill: '#E11D48', x: 560, y: 560, rotation: 3 })
  // global overlays
  const g = fr(s, 'Global overlays (App.tsx)', { x: 60, y: 760, w: 760, layout: 'vertical', gap: 8, padding: 20, sizingV: 'hug', fill: '#BAE6FD', stroke: '#18181B', strokeWeight: 2, effects: [sh(4, 4)], rotation: 1 })
  tx(g, 'On every page (fixed / global)', { ...D(20, 'Bold', '-2%'), fill: '#18181B' })
  ;['Header · cork board (Paper) / tab bar (Hybrid, Digital) — sticky top', 'Dock · V select · P marker · N sticky · swatches · clear · B background', 'DrawingCanvas · fixed canvas, strokes in page coords', 'NotesLayer · sticky notes the visitor adds', 'Coordinates · X | Y readout, xl+ only', 'Loader · first open 1.9 s · page 1.15 s · mode 1.4 s', 'Footer · ruler + © line'].forEach((l) => tx(g, '• ' + l, { ...D(15, 'Regular', '0%', '140%'), fill: '#18181B', w: 720, textAutoResize: 'height' }))
}
function codeMapPage() {
  const s = board('Code map · where each piece lives', 1700, 0, 1300, 1060, '#FFFFFF')
  tx(s, 'Code map', { ...D(56, 'Bold', '-3%'), fill: '#18181B', x: 60, y: 48 })
  tx(s, 'Design layer → React component → file → data source', { ...Mo(14), fill: '#52525B', x: 60, y: 120 })
  const rows = [
    ['Header (paper + digital)', 'Header / DigitalHeader / NavNote / ControlCard / ModePicker', 'components/Sections.tsx', 'NAV, PROFILE'],
    ['Intro / About', 'Intro, Polaroid, Photo', 'components/Showcase.tsx', 'PROFILE, AWARDS, CERTIFICATES'],
    ['Journey board', 'JourneyBoard, ProjectPhoto, Note, Card', 'components/Journey.tsx', 'JOURNEY'],
    ['The workbench', 'Process, StepBox', 'components/Sections.tsx', 'STEPS (inline)'],
    ['Projects preview', 'ProjectsPreview', 'components/Sections.tsx', 'PROJECTS'],
    ['Schematic card', 'SchematicCard, BlockDiagram, SpecSheet', 'components/Schematic.tsx', 'PROJECTS'],
    ['Side projects', 'SideProjects', 'components/Showcase.tsx', 'SIDE_PROJECTS'],
    ['Skills', 'Skills, LevelBlocks', 'components/Showcase.tsx', 'SKILLS, SOFT_SKILLS'],
    ['Awards', 'Awards, Rosette', 'components/Showcase.tsx', 'AWARDS'],
    ['Certificates', 'Certificates', 'components/Showcase.tsx', 'CERTIFICATES'],
    ['Experience', 'Experience, PunchHoles', 'components/Sections.tsx', 'LOG'],
    ['Contact', 'Contact, PostageStamp', 'components/Sections.tsx', 'PROFILE'],
    ['Section label, tags, hand arrows', 'SectionLabel, Tag, HandArrow, HandCircle, Pins', 'components/Bits.tsx', '—'],
    ['Paper props', 'PushPin, Tape, PaperClip, BinderClip, Pencil, Ruler…', 'components/Craft.tsx', '—'],
    ['Decor (paper + digital)', 'BrushStroke, CoffeeRing, Doodle, NeonSign, Tablet, CircuitTrace…', 'components/Decor.tsx', '—'],
    ['Dock, canvas, notes', 'Dock, DrawingCanvas, NotesLayer, useWhiteboard', 'components/Whiteboard.tsx', 'BACKGROUNDS'],
    ['Drag anything', 'Draggable', 'components/Draggable.tsx', '—'],
    ['Loader', 'Loader (light bulb)', 'components/Loader.tsx', '—'],
    ['Sounds', 'sound.*, toggleSound', 'sound.ts', 'localStorage wb-sound'],
    ['Routing', 'Link, go, readPath', 'router.tsx', 'PATHS'],
    ['Tokens & mode styles', 'CSS variables, .paper, digital overrides', 'index.css', 'data-theme / data-zone'],
  ]
  const t = fr(s, 'table', { x: 60, y: 170, w: 1180, layout: 'vertical', sizingV: 'hug', stroke: '#18181B', strokeWeight: 2, strokeAlign: 'inside' })
  ;[['DESIGN LAYER', 'COMPONENT(S)', 'FILE (src/)', 'DATA'], ...rows].forEach((r, i) => {
    const row = fr(t, 'row ' + r[0], { layout: 'horizontal', gap: 16, padding: [10, 16, 10, 16], sizingH: 'fill', sizingV: 'hug', fill: i === 0 ? '#18181B' : i % 2 ? '#FFFFFF' : '#FAF8F5' })
    ;[260, 440, 250, 170].forEach((w, j) => tx(row, r[j], { ...(i === 0 ? Mo(11, 'Bold') : j === 0 ? D(15, 'Bold', '0%') : j === 2 ? Mo(13, 'Regular', '0%') : D(14, 'Regular', '0%')), fill: i === 0 ? '#FFFFFF' : j === 2 ? '#2563EB' : '#18181B', w, textAutoResize: 'height' }))
  })
}

const PAPER_HEX = { 'canvas-bg': '#FAF8F5', 'surface-card': '#FFFFFF', 'ink-primary': '#18181B', 'ink-secondary': '#52525B', 'grid-dot': '#D4D0C8', 'marker/blue': '#2563EB', 'marker/orange': '#EA580C', 'marker/red': '#E11D48', 'marker/green': '#16A34A', 'sticky/yellow': '#FEF08A', 'sticky/orange': '#FED7AA', 'sticky/blue': '#BAE6FD', 'desk/cork': '#C99D6C', 'desk/cork-dark': '#A37548', 'desk/cork-light': '#E2C196', 'desk/frame': '#6B4423', 'desk/manila': '#ECD29E', 'desk/manila-edge': '#D6B46F', 'desk/kraft': '#CFA877', 'rule/blue': 'rgba(59,130,246,.28)', 'rule/red': 'rgba(225,29,72,.45)', 'paper-ink': '#18181B' }
const BP_HEX = { 'canvas-bg': '#0B253C', 'surface-card': '#10314E', 'ink-primary': '#E0F2FE', 'ink-secondary': '#7DD3FC', 'grid-dot': 'rgba(125,211,252,.18)', 'marker/blue': '#2563EB', 'marker/orange': '#FB923C', 'marker/red': '#5EEAD4', 'marker/green': '#4ADE80', 'sticky/yellow': '#FEF08A', 'sticky/orange': '#FED7AA', 'sticky/blue': '#BAE6FD', 'desk/cork': '#133A5B', 'desk/cork-dark': '#0B2740', 'desk/cork-light': '#1F5482', 'desk/frame': '#7DD3FC', 'desk/manila': '#174468', 'desk/manila-edge': '#0F3352', 'desk/kraft': '#1D4E78', 'rule/blue': 'rgba(125,211,252,.22)', 'rule/red': 'rgba(251,113,133,.5)', 'paper-ink': '#18181B' }
const GROUPS = [['Surfaces & ink', ['canvas-bg', 'surface-card', 'ink-primary', 'ink-secondary', 'grid-dot', 'paper-ink']], ['Markers', ['marker/blue', 'marker/orange', 'marker/red', 'marker/green']], ['Sticky notes', ['sticky/yellow', 'sticky/orange', 'sticky/blue']], ['Desk materials', ['desk/cork', 'desk/cork-dark', 'desk/cork-light', 'desk/frame', 'desk/manila', 'desk/manila-edge', 'desk/kraft']], ['Rules', ['rule/blue', 'rule/red']]]
function tokensPage() {
  ;[['Paper', PAPER_HEX, 0], ['Blueprint', BP_HEX, 1060]].forEach(([mode, hex, x]) => {
    const b = fr(null, `Colour tokens · ${mode} mode`, { x, y: 0, w: 1000, layout: 'vertical', gap: 28, padding: 48, sizingV: 'hug', fill: CANVAS, stroke: '#18181B', strokeWeight: 2, strokeAlign: 'inside' })
    if (mode === 'Blueprint') cmd('variable.setMode', { ids: [ref(b)], collection: 'Theme', mode: 'Blueprint' })
    tx(b, `${mode} mode`, { ...D(48, 'Bold', '-3%'), fill: INK })
    tx(b, mode === 'Paper' ? 'data-theme="paper" (default) · also the paper sections of Hybrid' : 'data-theme="blueprint" (Digital) · also [data-zone="digital"] in Hybrid', { ...Mo(13), fill: INK2 })
    GROUPS.forEach(([g, names]) => {
      tx(b, g.toUpperCase(), { ...Mo(12, 'Bold'), fill: INK2 })
      const row = fr(b, g, { layout: 'horizontal', wrap: true, gap: 16, crossGap: 16, sizingH: 'fill', sizingV: 'hug' })
      names.forEach((n) => {
        const c = fr(row, 'swatch ' + n, { w: 140, layout: 'vertical', sizingV: 'hug', fill: SURF, stroke: INK, strokeWeight: 2, strokeAlign: 'inside' })
        rect(c, { name: n, w: 140, h: 72, fill: V(n), stroke: INK, strokeWeight: 0 })
        const l = fr(c, 'label', { layout: 'vertical', gap: 2, padding: [8, 10, 10, 10], sizingH: 'fill', sizingV: 'hug', stroke: INK, strokeTopWeight: 2, strokeBottomWeight: 0, strokeLeftWeight: 0, strokeRightWeight: 0 })
        tx(l, '--' + n.replace('/', '-').replace('desk-', '').replace('rule-', 'rule-'), { ...Mo(10, 'Bold', '0%'), fill: INK, sizingH: 'fill', textAutoResize: 'height' })
        tx(l, hex[n], { ...Mo(10, 'Regular', '0%'), fill: INK2 })
      })
    })
  })
  // typography
  const t = board('Typography', 0, 1500, 2060, 760, '#FAF8F5')
  tx(t, 'Typography', { ...D(48, 'Bold', '-3%'), fill: '#18181B', x: 48, y: 40 })
  const specs = [
    ['HERO NAME · Space Grotesk Bold 96 / 0.92 · -4%', PROFILE.name, D(96, 'Bold', '-4%', '92%')],
    ['SECTION TITLE · Space Grotesk Bold 48 · -3% (+ brush stroke)', 'The workbench', D(48, 'Bold', '-3%')],
    ['CARD TITLE · Space Grotesk Bold 24–30 · -3%', 'Ledgerline', D(30, 'Bold', '-3%')],
    ['BODY · Space Grotesk Regular 15–17 / 1.6', 'I break the system into small, honest blocks and use AI as a power tool.', D(17, 'Regular', '0%', '162%')],
    ['HANDWRITING · Caveat 20–30, tilted −2° to 3° (Digital: mono // comment)', "hi, that's me — AI speeds it up. It doesn't decide.", { fontFamily: CV, fontStyle: 'Regular', fontSize: 30 }],
    ['SPEC / LABEL · JetBrains Mono 10–13 · tracking 0.1em · uppercase', '[BLK_03] · X: 0420 | Y: 0180 · O──▶ :4000 /api/trpc', Mo(13)],
  ]
  let ty = 130
  specs.forEach(([a, b, f], i) => { label(t, a, 48, ty, 12); tx(t, b, { ...f, fill: i === 4 ? '#E11D48' : '#18181B', x: 48, y: ty + 22 }); ty += 22 + [100, 64, 44, 34, 44, 24][i] + 34 })
  // effects + backgrounds
  const e = board('Effects · shadows & glows', 0, 2360, 1000, 420, '#FAF8F5')
  tx(e, 'Effects', { ...D(48, 'Bold', '-3%'), fill: '#18181B', x: 48, y: 40 })
  ;[['card · 4px 4px 0 ink', sh(4, 4), 2, '#FFFFFF'], ['button · 3px 3px', sh(3, 3), 2, '#FFFFFF'], ['button hover · 5px 5px, −2px lift', sh(5, 5), 2, '#FFFFFF'], ['sketchbook · 6px 7px', sh(6, 7), 2, '#FFFFFF'], ['digital panel · cyan glow', glow('#38BDF866', 32), 1, '#10314E']].forEach(([l, ef, sw, f], i) => {
    rect(e, { name: l, x: 48 + i * 185, y: 140, w: 150, h: 110, fill: f, stroke: sw === 1 ? '#7DD3FC66' : '#18181B', strokeWeight: sw, effects: [ef] })
    tx(e, l, { ...Mo(11, 'Regular', '0%'), fill: '#52525B', x: 48 + i * 185, y: 270, w: 150, textAutoResize: 'height' })
  })
  const bg = board('Background paper stock (dock · B)', 1060, 2360, 1000, 420, '#FFFFFF')
  tx(bg, 'Backgrounds', { ...D(48, 'Bold', '-3%'), fill: '#18181B', x: 48, y: 40 })
  const tiles = ['dots', 'grid', 'lined', 'cross', 'iso', 'plain']
  tiles.forEach((id, i) => {
    const x0 = 48 + (i % 3) * 310, y0 = 120 + Math.floor(i / 3) * 145
    const f = fr(bg, 'pattern · ' + id, { x: x0, y: y0, w: 280, h: 100, fill: '#FAF8F5', stroke: '#18181B', strokeWeight: 2, clip: true })
    const c = '#C8C3B8'
    if (id === 'dots') for (let a = 0; a < 13; a++) for (let b = 0; b < 5; b++) ell(f, { x: 11 + a * 22, y: 11 + b * 22, w: 2.4, h: 2.4, fill: c })
    if (id === 'grid') { for (let a = 0; a < 14; a++) rect(f, { x: a * 22, y: 0, w: 1, h: 100, fill: a % 5 ? '#D4D0C873' : c }); for (let b = 0; b < 5; b++) rect(f, { x: 0, y: b * 22, w: 280, h: 1, fill: b % 5 ? '#D4D0C873' : c }) }
    if (id === 'lined') { for (let b = 1; b < 4; b++) rect(f, { x: 0, y: b * 32 - 1, w: 280, h: 1, fill: c }); rect(f, { x: 71, y: 0, w: 2, h: 100, fill: '#E11D4873' }) }
    if (id === 'cross') for (let a = 0; a < 7; a++) for (let b = 0; b < 3; b++) { rect(f, { x: 22 + a * 44, y: 16 + b * 44, w: 1.6, h: 12, fill: c }); rect(f, { x: 16 + a * 44, y: 22 + b * 44, w: 12, h: 1.6, fill: c }) }
    if (id === 'iso') { for (let a = -6; a < 12; a++) { vec(f, 'M0 0 L56 32.33', { x: a * 28, y: 0, w: 280, stroke: c, strokeWeight: 1 }); vec(f, 'M56 0 L0 32.33', { x: a * 28 - 252, y: 0, w: 280, stroke: c, strokeWeight: 1 }) } }
    if (id === 'plain') ell(f, { x: -40, y: -80, w: 360, h: 160, fill: '#D4D0C833' })
    tx(bg, `${id}${id === 'dots' ? ' (default)' : ''}`, { ...Mo(11), fill: '#52525B', x: x0, y: y0 + 106 })
  })
}
function compBoard(name, x, y, w, h, mode = 'Paper') {
  const b = fr(null, name, { x, y, w, h, fill: CANVAS, stroke: '#18181B', strokeWeight: 2, strokeAlign: 'inside', clip: false })
  if (mode === 'Blueprint') cmd('variable.setMode', { ids: [ref(b)], collection: 'Theme', mode: 'Blueprint' })
  tx(b, name, { ...D(28, 'Bold', '-2%'), fill: INK, x: 32, y: 24 })
  return b
}
function componentsPage() {
  ;[['Paper', 0, { dig: false }], ['Blueprint', 1320, { dig: true }]].forEach(([mode, x0, ctx]) => {
    const tagMode = mode === 'Paper' ? 'Paper' : 'Digital'
    // buttons + tags
    const b = compBoard(`Buttons & tags · ${tagMode}`, x0, 0, 1240, 300, mode)
    const r = fr(b, 'row', { x: 32, y: 90, layout: 'horizontal', gap: 24, crossAlign: 'center', sizingH: 'hug', sizingV: 'hug' })
    const cmp = (fn, nm) => { const c = mk('component', r, { name: nm, fills: [], layout: 'horizontal', sizingH: 'hug', sizingV: 'hug', clip: false }); fn(c); return c }
    if (!ctx.dig) {
      cmp((c) => btn(ctx, c, 'See my projects ↓', 'primary'), 'Button/Primary')
      cmp((c) => btn(ctx, c, 'Grab a marker', 'secondary', '(P)'), 'Button/Secondary')
      cmp((c) => btn(ctx, c, 'Leave a sticky note', 'sticky', '(N)'), 'Button/Sticky')
    } else { btn(ctx, r, 'See my projects ↓', 'primary'); btn(ctx, r, 'Grab a marker', 'secondary', '(P)'); btn(ctx, r, 'Leave a sticky note', 'sticky', '(N)') }
    const r2 = fr(b, 'tags', { x: 32, y: 180, layout: 'horizontal', gap: 16, crossAlign: 'center', sizingH: 'hug', sizingV: 'hug' })
    tag(ctx, r2, 'TYPESCRIPT'); tag(ctx, r2, '● IN BETA', 'blue'); tag(ctx, r2, '● DEPLOYED', 'green')
    chip(ctx, r2, '[BLK_03]', -2)
    tx(b, ctx.dig ? 'Digital: 1px cyan border, mono caps, glow on hover, no lift.' : 'Hover: lift −2px with a 5px shadow · Active: press +2px with a 1px shadow.', { ...Mo(12, 'Regular', '0%'), fill: INK2, x: 32, y: 250 })

    // section label + explore
    const s = compBoard(`Section label & explore bar · ${tagMode}`, x0, 340, 1240, 380, mode)
    const sw = fr(s, 'demo', { x: 32, y: 90, w: 1176, layout: 'vertical', sizingV: 'hug' })
    sectionLabel(ctx, sw, 'BLK_03', 'Projects', 'pulled from the filing cabinet')
    explore(ctx, sw, 3, 9, 'projects')

    // notes, pins, tapes
    const n = compBoard(`Notes, pins & tapes · ${tagMode}`, x0, 760, 1240, 400, mode)
    const nr = fr(n, 'notes', { x: 32, y: 90, layout: 'horizontal', gap: 28, crossAlign: 'min', sizingH: 'hug', sizingV: 'hug' })
    ;[['yellow', SY], ['orange', SO], ['blue', SB]].forEach(([c, v], i) => {
      const f = fr(nr, `Sticky note/${c}`, { w: 200, layout: 'vertical', sizingV: 'hug', ...stickyProps(ctx, v), rotation: rot(ctx, [-2, 1.5, 3][i]) })
      const hd = fr(f, 'drag handle', { layout: 'horizontal', mainAlign: 'spaceBetween', crossAlign: 'center', padding: [4, 8, 4, 8], sizingH: 'fill', sizingV: 'hug', stroke: ctx.dig ? '#7DD3FC40' : '#18181B40', strokeBottomWeight: 2, strokeTopWeight: 0, strokeLeftWeight: 0, strokeRightWeight: 0, dashes: [4, 3] })
      tx(hd, `⠿ NOTE_0${i + 1}`, { ...Mo(10, 'Regular', '5%'), fill: ctx.dig ? INK : '#18181B' }); tx(hd, '×', { ...Mo(14), fill: ctx.dig ? INK : '#18181B' })
      tx(f, hs(ctx, 'Leave a note for me...'), { ...hand(ctx, 24), fill: ctx.dig ? INK : '#18181B', opacity: 0.4, w: 176, x: 12, h: 128, textAutoResize: 'none' })
      spacer(f, 100)
    })
    const pr = fr(n, 'pins', { x: 720, y: 100, layout: 'horizontal', gap: 22, sizingH: 'hug', sizingV: 'hug' })
    Object.keys(PINS).forEach((c) => { const pc = fr(pr, 'pin ' + c, { w: 22, h: 22 }); pin(ctx, pc, c, 22, 0, 0) })
    if (!ctx.dig) {
      Object.keys(TAPE).forEach((t, i) => { rect(n, { name: 'tape ' + t, x: 720 + (i % 3) * 160, y: 180 + Math.floor(i / 3) * 70, w: 120, h: 26, fill: TAPE[t] }); label(n, t, 720 + (i % 3) * 160, 212 + Math.floor(i / 3) * 70, 10) })
    } else tx(n, '// craft props (tape, clips, pencil, doodles) are hidden in Digital;\n// pins become glowing connection nodes.', { ...Mo(12, 'Regular', '0%'), fill: INK2, x: 720, y: 180, lineHeight: 22 })

    // schematic blocks + level + rosettes
    const sc = compBoard(`Schematic blocks & levels · ${tagMode}`, x0, 1200, 1240, 360, mode)
    const d = fr(sc, 'blocks', { x: 32, y: 90, w: 1000, layout: 'horizontal', crossAlign: 'center', sizingV: 'hug' })
    ;[['Bank feeds', 'io'], ['Ingest gateway', 'human'], ['Categoriser', 'ai'], ['Ledger core', 'store']].forEach(([l, kd], j) => {
      if (j) tx(d, 'O──▶', { ...Mo(12, 'Regular', '0%'), fill: INK2 })
      const [bgc, fg] = KIND[kd]
      const bl = fr(d, `Block/${kd}`, { layout: 'vertical', gap: 4, padding: 12, sizingH: 'fill', sizingV: 'hug', fill: bgc, stroke: INK, strokeWeight: 2, strokeAlign: 'inside', effects: ctx.dig ? [] : [sh(3, 3)] })
      tx(bl, `BLK_0${j + 1}${kd === 'ai' ? ' · AI' : ''}`, { ...Mo(10), fill: fg, opacity: 0.7 })
      tx(bl, (kd === 'ai' ? '✦ ' : '') + l, { ...D(14, 'Bold', '0%'), fill: fg })
      tx(bl, `kind: ${kd}`, { ...D(12, 'Regular', '0%'), fill: fg, opacity: 0.75 })
    })
    const lv = fr(sc, 'levels', { x: 32, y: 230, layout: 'horizontal', gap: 32, crossAlign: 'center', sizingH: 'hug', sizingV: 'hug' })
    levelBlocks(lv, 5, false); levelBlocks(lv, 3, false); levelBlocks(lv, 4, true)
    tx(lv, 'level blocks · ink / AI blue', { ...Mo(11, 'Regular', '0%'), fill: INK2 })
    ;['WINNER', '1ST PLACE', '2ND PLACE', 'INTERNAL'].forEach((pl, i) => { const w = fr(sc, 'rosette', { x: 760 + i * 100, y: 210, w: 64, h: 92 }); rosette(ctx, w, pl) })

    // dock + chrome
    const k2 = compBoard(`Dock, coordinates & page chrome · ${tagMode}`, x0, 1600, 1240, 420, mode)
    const dk = fr(k2, 'dock wrap', { x: 32, y: 90, layout: 'horizontal', sizingH: 'hug', sizingV: 'hug' }); dock(ctx, dk)
    const cw = fr(k2, 'coords wrap', { x: 760, y: 100, layout: 'horizontal', sizingH: 'hug', sizingV: 'hug' }); coords(ctx, cw)
    const pb = fr(k2, 'page back', { x: 12, y: 160, w: 600, layout: 'vertical', sizingV: 'hug' }); pageBack(ctx, pb, 'Projects')
    const po = fr(k2, 'outro', { x: 12, y: 250, w: 1200, layout: 'vertical', sizingV: 'hug' }); pageOutro(ctx, po)
  })
  // nav notes + headers (paper only; digital header shown on screens)
  const nv = compBoard('Navigation · nav notes (Paper header)', 0, 2060, 1240, 260)
  const row = fr(nv, 'notes', { x: 32, y: 110, layout: 'horizontal', gap: 24, crossAlign: 'center', sizingH: 'hug', sizingV: 'hug' })
  NAV.forEach((n, i) => navNote(row, n, i === 0))
  tx(nv, 'Material per page: sticky · manila folder · graph paper · kraft tag · envelope. Active = straight + red hand circle.', { ...Mo(12, 'Regular', '0%'), fill: INK2, x: 32, y: 200 })
  // loader
  ;[['paper', 0], ['hybrid', 440], ['digital', 880]].forEach(([m, dx]) => loaderFrame(m, 1320 + dx, 2060))
}
const BULB = ['M100 20 C 55 20 30 55 30 92 C 30 122 48 140 62 158 C 70 168 72 178 72 190 L 128 190 C 128 178 130 168 138 158 C 152 140 170 122 170 92 C 170 55 145 20 100 20 Z', 'M86 190 L 86 132 L 93 120 L 100 132 L 107 120 L 114 132 L 114 190', 'M74 202 L 126 202 M76 214 L 124 214 M80 226 L 120 226 M88 238 Q 100 250 112 238']
const RAYS = 'M100 -6 L 100 -28 M38 14 L 22 -2 M162 14 L 178 -2 M12 86 L -12 86 M188 86 L 212 86'
function loaderFrame(m, x, y) {
  const dig = m === 'digital'
  const f = fr(null, `Loader · ${m} (lit state)`, { x, y, w: 400, h: 440, fill: CANVAS, stroke: '#18181B', strokeWeight: 2, layout: 'vertical', crossAlign: 'center', padding: [24, 0, 24, 0], gap: 12 })
  if (dig) cmd('variable.setMode', { ids: [ref(f)], collection: 'Theme', mode: 'Blueprint' })
  const g = fr(f, 'bulb', { w: 260, h: 290 })
  const s = 0.8
  const scale = (d) => d.replace(/-?\d+(\.\d+)?/g, (v) => (parseFloat(v) * s).toFixed(1))
  const stroke = dig ? INK2 : m === 'hybrid' ? BLUE : INK
  vec(g, scale(BULB[0]), { name: 'glass (lit)', x: 50, y: 40, fill: dig ? '#7DD3FC38' : SY, stroke, strokeWeight: dig ? 2 : 3.2, effects: [glow(dig ? '#7DD3FCB3' : '#FACC15BF', 22)] })
  vec(g, scale(BULB[1]), { name: 'filament', x: 50, y: 40, stroke, strokeWeight: dig ? 2 : 3.2 })
  vec(g, scale(BULB[2]), { name: 'screw base', x: 50, y: 40, stroke, strokeWeight: dig ? 2 : 3.2, strokeCap: 'round' })
  vec(g, scale(RAYS), { name: 'rays', x: 50, y: 40, stroke: dig ? INK2 : ORANGE, strokeWeight: dig ? 2 : 3.2, strokeCap: 'round' })
  tx(f, dig ? 'WORKSPACE READY' : m === 'hybrid' ? 'sketching + compiling...' : 'got an idea!', dig ? { ...Mo(12, 'Regular', '25%'), fill: INK2 } : { fontFamily: CV, fontStyle: 'Regular', fontSize: 30, fill: INK })
  const bar = fr(f, 'progress', { layout: 'horizontal', gap: 12, crossAlign: 'center', sizingH: 'hug', sizingV: 'hug' })
  const tr = fr(bar, 'track', { w: dig ? 192 : 160, h: dig ? 6 : 8, stroke: dig ? '#7DD3FC99' : INK, strokeWeight: dig ? 1 : 2, strokeAlign: 'inside' })
  rect(tr, { w: dig ? 192 : 160, h: dig ? 6 : 8, fill: dig ? INK2 : INK })
  tx(bar, '100%', { ...Mo(11), fill: INK2 })
}

/* ------------------------------------------------------------------ assemble */
for (const f of ['SpaceGrotesk', 'Caveat', 'JetBrainsMono']) script.push({ command: 'text.loadFont', params: { path: `${FONTDIR}/${f}.ttf` } })
script.push({ command: 'variable.createCollection', params: { name: 'Theme', modes: ['Paper', 'Blueprint'] } })
const rgba = (s) => { if (s.startsWith('#')) return s; const [r, g, b, a] = s.match(/[\d.]+/g).map(Number); return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase() + Math.round(a * 255).toString(16).padStart(2, '0').toUpperCase() }
for (const n of Object.keys(PAPER_HEX)) script.push({ command: 'variable.create', params: { collection: 'Theme', name: n, type: 'color', values: { Paper: rgba(PAPER_HEX[n]), Blueprint: rgba(BP_HEX[n]) } } })

script.push({ command: 'page.rename', params: { name: '00 · Cover & Sitemap' } })
batch(() => { coverPage(); sitemapPage(); codeMapPage() })
script.push({ command: 'page.add', params: { name: '01 · Design Tokens' } }, { command: 'page.select', params: { index: 1 } })
batch(tokensPage)
script.push({ command: 'page.add', params: { name: '02 · Components' } }, { command: 'page.select', params: { index: 2 } })
batch(componentsPage)
script.push({ command: 'page.add', params: { name: '03 · Screens · Paper' } }, { command: 'page.select', params: { index: 3 } })
screenX = 0
batch(() => overview('Overview · / · Paper', 'paper'))
batch(() => screen('Projects · /projects · Paper', 'paper', '/projects', (sc, ctx) => { pageBack(ctx, sc, 'Projects'); schematics(ctx, sc); pageOutro(ctx, sc) }))
batch(() => screen('Skills · /skills · Paper', 'paper', '/skills', (sc, ctx) => { pageBack(ctx, sc, 'Skills'); skillsFull(ctx, sc); pageOutro(ctx, sc) }))
batch(() => screen('Credentials · /credentials · Paper', 'paper', '/credentials', (sc, ctx) => { pageBack(ctx, sc, 'Credentials'); awards(ctx, sc, false); certificates(ctx, sc, false); pageOutro(ctx, sc) }))
batch(() => screen('Experience · /experience · Paper', 'paper', '/experience', (sc, ctx) => { pageBack(ctx, sc, 'Experience'); experience(ctx, sc, false); pageOutro(ctx, sc) }))
script.push({ command: 'page.add', params: { name: '04 · Screens · Digital & Hybrid' } }, { command: 'page.select', params: { index: 4 } })
screenX = 0
batch(() => overview('Overview · / · Digital', 'digital'))
batch(() => screen('Projects · /projects · Digital', 'digital', '/projects', (sc, ctx) => { pageBack(ctx, sc, 'Projects'); schematics(ctx, sc); pageOutro(ctx, sc) }))
batch(() => overview('Overview · / · Hybrid', 'hybrid'))
script.push({ command: 'page.select', params: { index: 0 } })

writeFileSync(OUT, JSON.stringify(script))
console.log('steps', script.length, 'nodes', k)
