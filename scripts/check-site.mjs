// Site quality gate: `pnpm check` (builds, serves, audits) or `node scripts/check-site.mjs --url http://localhost:8443`.
// Loads every page at desktop, tablet and phone widths in headless Chrome and fails on the rules in QUALITY.md.
// Screenshots and a report land in .quality/ (gitignored) for a human look.
import { spawn, execSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chrome, sleep } from './chrome.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, '.quality')
const arg = (k) => {
  const i = process.argv.indexOf(k)
  return i > -1 ? process.argv[i + 1] : null
}
const PATHS = [...readFileSync(join(ROOT, 'src/router.tsx'), 'utf8').match(/PATHS = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
// Light at every width, plus dark at desktop width (the theme follows the OS on a first visit).
const RUNS = [
  { width: 1440, scheme: 'light' },
  { width: 1280, scheme: 'light' },
  { width: 768, scheme: 'light' },
  { width: 390, scheme: 'light' },
  { width: 360, scheme: 'light' },
  { width: 1440, scheme: 'dark' },
]

let server
let base = arg('--url')
if (!base) {
  console.log('building...')
  execSync('pnpm exec vite build --logLevel warn', { cwd: ROOT, stdio: 'inherit' })
  const port = 4799
  server = spawn(process.execPath, [join(ROOT, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], {
    cwd: ROOT,
    stdio: 'ignore',
  })
  base = `http://127.0.0.1:${port}`
  for (let i = 0; i < 50; i++) {
    if (await fetch(base).then((r) => r.ok).catch(() => false)) break
    await sleep(200)
  }
}

rmSync(OUT, { recursive: true, force: true })
const audit = readFileSync(join(ROOT, 'scripts/audit-page.js'), 'utf8').trim().replace(/^;/, '').replace(/;$/, '')
const c = await chrome()
const consoleErrors = []
c.on('Runtime.exceptionThrown', (e) => consoleErrors.push(e.exceptionDetails.exception?.description || e.exceptionDetails.text))
c.on('Runtime.consoleAPICalled', (e) => e.type === 'error' && consoleErrors.push(e.args.map((a) => a.value ?? a.description).join(' ')))

const results = []
try {
  for (const { width, scheme } of RUNS) {
    const dir = scheme === 'light' ? String(width) : `${width}-${scheme}`
    mkdirSync(join(OUT, dir), { recursive: true })
    for (const path of PATHS) {
      consoleErrors.length = 0
      // A distinct query per page forces a real load (a hash-only change fires no load event).
      await c.load(`${base}/?check=${dir}-${PATHS.indexOf(path)}#${path}`, width, 900, scheme)
      const { fail, warn } = await c.evaluate(`(${audit})(${JSON.stringify(PATHS)}, ${width})`)
      for (const e of consoleErrors) fail.push(`Console error: ${e.split('\n')[0]}`)
      const name = path === '/' ? 'home' : path.slice(1)
      writeFileSync(join(OUT, dir, `${name}.png`), await c.screenshot(width))
      results.push({ width: dir, path, fail, warn })
    }
  }
} finally {
  c.close()
  server?.kill()
}

// Report: the same finding on several pages is listed once with the pages it hit.
const merge = (kind) => {
  const map = new Map()
  for (const r of results) for (const m of r[kind]) map.set(m, [...(map.get(m) || []), `${r.path} @${r.width}`])
  return [...map].map(([m, where]) => `- ${m}  [${where.join(', ')}]`)
}
const fails = merge('fail')
const warns = merge('warn')
const report = [`# Site check`, ``, `${fails.length} failures, ${warns.length} warnings. Screenshots: .quality/<width>/<page>.png`, ``, `## Failures`, ...(fails.length ? fails : ['- none']), ``, `## Warnings`, ...(warns.length ? warns : ['- none']), ``].join('\n')
writeFileSync(join(OUT, 'report.md'), report)
console.log(report)
process.exit(fails.length ? 1 : 0)
