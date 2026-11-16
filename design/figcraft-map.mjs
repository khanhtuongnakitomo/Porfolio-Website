// Maps the running portfolio site into a FigCraft file: one 1440px frame per route, layer for layer.
// It renders each route in headless Chrome, reads every element's real box, paint, border, radius,
// shadow, rotation and text (design/dom-extract.js), and writes a figcraft-cli script from that.
//
// Usage (dev server running):
//   node design/figcraft-map.mjs [--base http://localhost:8443] [--out design/portfolio-map.figcraft] [--shots <dir>]
// Needs Chrome and figcraft-cli (paths below, or CHROME / FIGCRAFT_CLI env vars).
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chrome } from '../scripts/chrome.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const arg = (k, d) => {
  const i = process.argv.indexOf(k)
  return i > -1 ? process.argv[i + 1] : d
}
const BASE = arg('--base', 'http://localhost:8443')
const OUT = resolve(arg('--out', join(HERE, 'portfolio-map.figcraft')))
const SHOTS = arg('--shots', null)
const WIDTH = 1440
const FIGCRAFT =
  process.env.FIGCRAFT_CLI || 'C:/Users/tuong/AppData/Local/Programs/FigCraft/figcraft-0.18.1-windows-x64-portable/figcraft-cli.exe'
const FONTS = ['Archivo.ttf', 'Inter.ttf', 'InstrumentSerif-Regular.ttf', 'InstrumentSerif-Italic.ttf', 'JetBrainsMono.ttf'].map((f) =>
  join(HERE, 'fonts', f).replaceAll('\\', '/'),
)
const ROUTES = [
  ['About', '/'],
  ['Projects', '/projects'],
  ['Journey', '/journey'],
  ['Life', '/life'],
]

/* ------------------------------------------------------------------ headless Chrome (shared with scripts/check-site.mjs) */
async function extractAll() {
  const extractor = readFileSync(join(HERE, 'dom-extract.js'), 'utf8')
  const c = await chrome()
  try {
    await c.send('Page.enable')
    await c.send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: 900, deviceScaleFactor: 1, mobile: false })
    // Reduced motion: headline reveals and the console typewriter land in their final state at once.
    await c.send('Emulation.setEmulatedMedia', {
      features: [
        { name: 'prefers-reduced-motion', value: 'reduce' },
        { name: 'prefers-color-scheme', value: 'light' },
      ],
    })
    const pages = []
    for (const [i, [label, route]] of ROUTES.entries()) {
      const loaded = c.once('Page.loadEventFired')
      await c.send('Page.navigate', { url: `${BASE}/?map=${i}#${route}` })
      await loaded
      await c.send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 900)))', awaitPromise: true })
      const { result } = await c.send('Runtime.evaluate', { expression: extractor, returnByValue: true })
      if (result.type !== 'string') throw new Error(`extract failed on ${route}: ${JSON.stringify(result).slice(0, 300)}`)
      const tree = JSON.parse(result.value)
      pages.push({ label, route, ...tree })
      if (SHOTS) {
        mkdirSync(SHOTS, { recursive: true })
        const shot = await c.send('Page.captureScreenshot', {
          format: 'png',
          captureBeyondViewport: true,
          clip: { x: 0, y: 0, width: WIDTH, height: tree.page.h, scale: 1 },
        })
        writeFileSync(join(SHOTS, `${label}.png`), Buffer.from(shot.data, 'base64'))
      }
      console.log(`extracted ${route}: ${count(tree.children)} layers, ${tree.page.h}px tall`)
    }
    return pages
  } finally {
    c.close()
  }
}
const count = (ns) => ns.reduce((n, c) => n + 1 + count(c.children || []), 0)

/* ------------------------------------------------------------------ FigCraft script */
const r2 = (n) => Math.round(n * 100) / 100

function build(pages) {
  const script = FONTS.map((path) => ({ command: 'text.loadFont', params: { path } }))
  let k = 0
  let X = 0
  for (const pg of pages) {
    const C = []
    const pageId = 'p' + k++
    C.push({
      command: 'node.create',
      as: pageId,
      params: {
        type: 'frame',
        name: `${pg.label} â€” #${pg.route} Â· ${WIDTH}`,
        x: X,
        y: 0,
        width: WIDTH,
        height: pg.page.h,
        select: false,
        props: { fills: pg.page.bg ? [pg.page.bg] : ['#f4f4f4'], clip: true },
      },
    })
    const root = { as: pageId, cx: WIDTH / 2, cy: pg.page.h / 2, w: WIDTH, h: pg.page.h, rot: 0 }
    const emit = (n, parent) => {
      const cxp = n.x + n.w / 2,
        cyp = n.y + n.h / 2
      // Into the parent's unrotated frame (CSS rotation is clockwise, about the centre).
      const t = (-parent.rot * Math.PI) / 180
      const dx = cxp - parent.cx,
        dy = cyp - parent.cy
      const lx = dx * Math.cos(t) - dy * Math.sin(t) + parent.w / 2
      const ly = dx * Math.sin(t) + dy * Math.cos(t) + parent.h / 2
      const as = 'n' + k++
      const name = (n.name || n.kind).replace(/\s+/g, ' ').slice(0, 80)
      if (n.kind === 'text') {
        const { kind, name: _n, text, x, y, w, h, wrap, children, runs, ...font } = n
        const props = { ...font, textAutoResize: wrap ? 'height' : 'widthAndHeight' }
        if (n.lineHeight == null) props.lineHeight = 'auto'
        const params = { type: 'text', parent: { $ref: parent.as }, x: r2(lx - w / 2), y: r2(ly - h / 2), name, text, select: false, props }
        if (wrap) params.width = Math.ceil(w + 2)
        C.push({ command: 'node.create', as, params })
        for (const run of runs || []) C.push({ command: 'text.style', params: { id: { $ref: as }, ...run } })
        return
      }
      if (n.kind === 'svg') {
        C.push({ command: 'node.create', as, params: { type: 'frame', parent: { $ref: parent.as }, x: r2(lx - n.w / 2), y: r2(ly - n.h / 2), width: r2(n.w), height: r2(n.h), name, select: false, props: { fills: [], clip: false } } })
        // FigCraft's own SVG importer parses some logo paths (e.g. Go) that raw vector path data drops.
        const vb = [n.vbx, n.vby, n.w / n.s, n.h / n.s].map(r2).join(' ')
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${r2(n.w)}" height="${r2(n.h)}">${n.paths
          .map((p) => `<path fill="${p.fill}" d="${p.d}"/>`)
          .join('')}</svg>`
        const v = 'n' + k++
        C.push({ command: 'file.import', as: v, params: { data: Buffer.from(svg).toString('base64'), name: 'logo.svg', x: 0, y: 0 } })
        C.push({ command: 'node.reparent', params: { ids: [{ $ref: v }], parent: { $ref: as } } })
        C.push({ command: 'node.set', params: { ids: [{ $ref: v }], x: 0, y: 0, name: 'logo' } })
        return
      }
      const props = { fills: n.fills || [], clip: !!n.clip }
      for (const key of ['stroke', 'strokeWeight', 'strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight', 'dashes', 'cornerRadius', 'effects', 'opacity'])
        if (n[key] != null) props[key] = n[key]
      if (n.stroke) props.strokeAlign = 'inside'
      if (n.rot) props.rotation = -n.rot
      C.push({
        command: 'node.create',
        as,
        params: { type: 'frame', parent: { $ref: parent.as }, x: r2(lx - n.w / 2), y: r2(ly - n.h / 2), width: Math.max(0.01, r2(n.w)), height: Math.max(0.01, r2(n.h)), name, select: false, props },
      })
      const me = { as, cx: cxp, cy: cyp, w: n.w, h: n.h, rot: parent.rot + (n.rot || 0) }
      for (const c of n.children || []) emit(c, me)
    }
    for (const n of pg.children) emit(n, root)
    script.push({ command: 'command.batch', params: { label: `Map ${pg.route}`, commands: C } })
    X += WIDTH + 200
  }
  return script
}

/* ------------------------------------------------------------------ run */
const pages = await extractAll()
const script = build(pages)
const scriptPath = OUT.replace(/\.figcraft$/, '.script.json')
writeFileSync(scriptPath, JSON.stringify(script))
const log = execFileSync(FIGCRAFT, ['run', scriptPath, '--out', OUT], { encoding: 'utf8', maxBuffer: 1 << 28 })
const bad = log.split('\n').filter((l) => l.includes('"ok":false'))
if (bad.length) console.error(bad.join('\n'))
rmSync(scriptPath)
console.log(`wrote ${OUT}`)
