// Lets phones stream the films. Safari only plays a video when the server can send part of a file
// (HTTP range requests), and the static file host always sends the whole file.
export default {
  async fetch(request, env) {
    const range = request.headers.get('Range')
    const file = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers: withoutRange(request.headers) }))
    // A missing film falls back to index.html: pass that and "not modified" replies through untouched.
    if (file.status !== 200 || !file.headers.get('Content-Type')?.startsWith('video/')) return file

    const headers = new Headers(file.headers)
    headers.set('Accept-Ranges', 'bytes')
    const match = /^bytes=(\d*)-(\d*)$/.exec(range ?? '')
    if (!match || (!match[1] && !match[2]) || request.method !== 'GET') return new Response(file.body, { status: 200, headers })

    const bytes = await file.arrayBuffer()
    const size = bytes.byteLength
    // "bytes=-500" means the last 500 bytes.
    const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
    const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1
    if (start >= size || start > end) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`)
    headers.set('Content-Length', String(end - start + 1))
    return new Response(bytes.slice(start, end + 1), { status: 206, headers })
  },
}

function withoutRange(source) {
  const headers = new Headers(source)
  headers.delete('Range')
  headers.delete('If-Range')
  return headers
}
