// Dev-only Vite plugin: stores review comments made on the running site (src/dev/review.tsx)
// in design/review-comments.json, where Claude reads them, fixes things, and writes replies back.
import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'

export type ReviewComment = {
  id: string
  created: string
  page: string
  width: number
  kind: 'like' | 'dislike' | 'change'
  text: string
  status: 'open' | 'done'
  /** Written by Claude when the comment is handled. */
  reply?: string
  target: { selector: string; component: string; label: string; text: string; html: string }
}

export function reviewPlugin(file: string): Plugin {
  const read = (): ReviewComment[] => {
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'))
    } catch {
      return []
    }
  }
  const write = (list: ReviewComment[]) => {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, JSON.stringify(list, null, 2) + '\n')
  }
  const body = (req: import('node:http').IncomingMessage) =>
    new Promise<string>((res) => {
      let s = ''
      req.on('data', (c) => (s += c))
      req.on('end', () => res(s))
    })

  return {
    name: 'site-review',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__review', async (req, res) => {
        res.setHeader('Content-Type', 'application/json')
        const url = new URL(req.url || '/', 'http://x')
        const list = read()
        if (req.method === 'GET') return res.end(JSON.stringify(list))
        if (req.method === 'POST') {
          const c = JSON.parse(await body(req)) as ReviewComment
          const n = list.reduce((m, x) => Math.max(m, Number(x.id.replace(/\D/g, '')) || 0), 0) + 1
          const saved: ReviewComment = { ...c, id: `c${n}`, created: new Date().toISOString(), status: 'open' }
          write([...list, saved])
          return res.end(JSON.stringify(saved))
        }
        if (req.method === 'DELETE') {
          write(list.filter((c) => c.id !== url.searchParams.get('id')))
          return res.end('{"ok":true}')
        }
        res.statusCode = 405
        res.end('{}')
      })
    },
  }
}
