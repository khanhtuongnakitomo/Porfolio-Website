// Drives the running FigCraft app (started with `figcraft.exe --control 7979`) through its MCP server.
// Usage: node design/fc-live.mjs '<json array of {tool, args}>'   e.g. '[{"tool":"run_command","args":{"command":"comment.list"}}]'
// Prints one JSON result per call.
import { spawn } from 'node:child_process'

const CLI = process.env.FIGCRAFT_CLI || 'C:/Users/tuong/AppData/Local/Programs/FigCraft/figcraft-0.18.1-windows-x64-portable/figcraft-cli.exe'
const arg = process.argv[2] || '[]'
// Accept a .json file path too: Windows PowerShell mangles quotes in JSON passed as an argument.
const calls = JSON.parse(arg.endsWith('.json') ? (await import('node:fs')).readFileSync(arg, 'utf8') : arg)
const proc = spawn(CLI, ['mcp', '--attach', process.env.FIGCRAFT_PORT || '7979', '--timeout', '120'], { stdio: ['pipe', 'pipe', 'inherit'] })

let buf = ''
const waiting = new Map()
proc.stdout.on('data', (d) => {
  buf += d
  let i
  while ((i = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, i).trim()
    buf = buf.slice(i + 1)
    if (!line) continue
    const msg = JSON.parse(line)
    if (msg.id != null && waiting.has(msg.id)) waiting.get(msg.id)(msg), waiting.delete(msg.id)
  }
})
let id = 0
const rpc = (method, params) =>
  new Promise((res) => {
    const n = ++id
    waiting.set(n, res)
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: n, method, params }) + '\n')
  })

await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'fc-live', version: '1' } })
proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n')
for (const c of calls) {
  const r = await rpc('tools/call', { name: c.tool, arguments: c.args || {} })
  if (r.error) console.log(JSON.stringify({ tool: c.tool, error: r.error }))
  else {
    const text = (r.result.content || []).filter((x) => x.type === 'text').map((x) => x.text).join('\n')
    const images = (r.result.content || []).filter((x) => x.type === 'image')
    console.log(JSON.stringify({ tool: c.tool, isError: !!r.result.isError, text: text.slice(0, 20000), images: images.length }))
    if (c.saveImage && images[0]) (await import('node:fs')).writeFileSync(c.saveImage, Buffer.from(images[0].data, 'base64'))
  }
}
proc.stdin.end()
proc.kill()
