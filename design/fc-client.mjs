// Small MCP client for the running FigCraft app (started with `figcraft.exe --control 7979`).
import { spawn } from 'node:child_process'

export const FIGCRAFT_CLI =
  process.env.FIGCRAFT_CLI || 'C:/Users/tuong/AppData/Local/Programs/FigCraft/figcraft-0.18.1-windows-x64-portable/figcraft-cli.exe'

export async function figcraft(port = process.env.FIGCRAFT_PORT || '7979') {
  const proc = spawn(FIGCRAFT_CLI, ['mcp', '--attach', String(port), '--timeout', '120'], { stdio: ['pipe', 'pipe', 'ignore'] })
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
  await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'fc-client', version: '1' } })
  proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n')

  /** Calls a tool; returns the parsed JSON text result (or the raw MCP result for images). */
  const call = async (tool, args = {}) => {
    const r = await rpc('tools/call', { name: tool, arguments: args })
    if (r.error) throw new Error(`${tool}: ${r.error.message}`)
    if (r.result.isError) throw new Error(`${tool}: ${(r.result.content || []).map((c) => c.text).join(' ')}`)
    const text = (r.result.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n')
    try {
      return text ? JSON.parse(text) : r.result
    } catch {
      return text
    }
  }
  const command = (name, params = {}) => call('run_command', { command: name, params })
  const close = () => (proc.stdin.end(), proc.kill())
  return { call, command, close, raw: rpc }
}
