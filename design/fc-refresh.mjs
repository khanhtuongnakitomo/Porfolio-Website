// Rebuilds the FigCraft map from the running site and swaps it into the open FigCraft app,
// keeping every comment thread (text, replies, resolved state) where it was.
// Usage (dev server and `figcraft.exe --control 7979` running): node design/fc-refresh.mjs
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { figcraft } from './fc-client.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const FILE = join(HERE, 'portfolio-map.figcraft').replaceAll('\\', '/')

const fc = await figcraft()
try {
  // 1. Keep the comment threads.
  const { comments = [] } = await fc.command('comment.list', { resolved: 'all' }).catch(() => fc.command('comment.list'))
  console.log(`saved ${comments.length} comment threads`)

  // 2. Rebuild the map file from the site.
  execFileSync(process.execPath, [join(HERE, 'figcraft-map.mjs')], { stdio: 'inherit' })

  // 3. Swap it in. Unsaved edits in the open copy are never thrown away: they are saved to
  //    their own file first, and the new map opens in a fresh tab.
  const doc = await fc.call('inspect_document', { depth: 0 })
  const dirty = (doc.document ?? doc).dirty
  if (dirty) {
    const d = new Date()
    const p2 = (n) => String(n).padStart(2, '0')
    const stamp = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}` // local time
    const keep = join(HERE, `portfolio-map.your-edits-${stamp}.figcraft`).replaceAll('\\', '/')
    await fc.call('save_file', { path: keep })
    console.log(`your unsaved edits are kept in ${keep}`)
    await fc.command('file.open', { path: FILE })
  } else {
    await fc.command('file.open', { path: FILE, reload: true })
  }
  for (const c of comments.sort((a, b) => a.created - b.created)) {
    const { id } = await fc.command('comment.add', { x: c.x, y: c.y, text: c.text, author: c.author, anchor: true })
    for (const r of c.replies || []) await fc.command('comment.reply', { id, text: r.text, author: r.author })
    if (c.resolved) await fc.command('comment.resolve', { id })
  }
  await fc.call('save_file', {})
  console.log(`reloaded ${FILE} with ${comments.length} threads restored`)
} finally {
  fc.close()
}
