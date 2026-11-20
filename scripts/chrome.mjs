// Minimal headless Chrome over the DevTools protocol (no Puppeteer dependency).
// Used by scripts/check-site.mjs and design/figcraft-map.mjs.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CANDIDATES = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean)

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export async function chrome() {
  const bin = CANDIDATES.find((p) => existsSync(p))
  if (!bin) throw new Error('No Chrome or Edge found. Set the CHROME environment variable to its path.')
  const port = 9300 + Math.floor(Math.random() * 500)
  const profile = mkdtempSync(join(tmpdir(), 'site-chrome-'))
  const proc = spawn(bin, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], {
    stdio: 'ignore',
  })
  let target
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200)
    target = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }).then((r) => r.json()).catch(() => null)
  }
  if (!target) throw new Error('Chrome did not start')
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((r, j) => ((ws.onopen = r), (ws.onerror = j)))
  let id = 0
  const pending = new Map()
  const waiters = []
  const listeners = []
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data)
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id)
      pending.delete(msg.id)
      msg.error ? rej(new Error(msg.error.message)) : res(msg.result)
    } else if (msg.method) {
      waiters.filter((w) => w.method === msg.method).forEach((w) => (waiters.splice(waiters.indexOf(w), 1), w.res(msg.params)))
      listeners.filter((l) => l.method === msg.method).forEach((l) => l.fn(msg.params))
    }
  }
  const send = (method, params = {}) => new Promise((res, rej) => (pending.set(++id, { res, rej }), ws.send(JSON.stringify({ id, method, params }))))
  const once = (method) => new Promise((res) => waiters.push({ method, res }))
  const on = (method, fn) => listeners.push({ method, fn })
  const close = () => {
    ws.close()
    proc.kill()
    setTimeout(() => rmSync(profile, { recursive: true, force: true }), 1500)
  }
  /** Load a URL at a width, with reduced motion so reveals land in their final state, and wait for fonts. */
  const load = async (url, width, height = 900, scheme = 'light') => {
    const mobile = width < 768
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
    await send('Emulation.setTouchEmulationEnabled', { enabled: mobile })
    await send('Emulation.setEmulatedMedia', {
      features: [
        { name: 'prefers-reduced-motion', value: 'reduce' },
        { name: 'prefers-color-scheme', value: scheme },
      ],
    })
    const loaded = once('Page.loadEventFired')
    await send('Page.navigate', { url })
    // Never hang: a same-document navigation fires no load event.
    await Promise.race([loaded, sleep(15000).then(() => { throw new Error(`Timed out loading ${url}`) })])
    await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 700)))', awaitPromise: true })
  }
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text)
    return result.value
  }
  const screenshot = async (width) => {
    const h = await evaluate('document.documentElement.scrollHeight')
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: h, scale: 1 } })
    return Buffer.from(shot.data, 'base64')
  }
  await send('Page.enable')
  await send('Runtime.enable')
  return { send, once, on, load, evaluate, screenshot, close }
}
