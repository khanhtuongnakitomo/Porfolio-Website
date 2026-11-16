/* Runs inside the page (injected by figcraft-map.mjs). Walks the rendered DOM and returns a plain
 * layer tree: absolute page coordinates, unrotated sizes, paints, strokes, radii, shadows and text. */
;(() => {
  /* ---------- colours: let the browser resolve any CSS colour (oklab, color-mix, …) to sRGB ---------- */
  const cv = document.createElement('canvas')
  cv.width = cv.height = 1
  const cx = cv.getContext('2d', { willReadFrequently: true })
  const colorCache = new Map()
  function col(c) {
    if (!c || c === 'transparent' || c === 'none') return null
    if (colorCache.has(c)) return colorCache.get(c)
    cx.clearRect(0, 0, 1, 1)
    cx.fillStyle = '#000'
    cx.fillStyle = c
    cx.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = cx.getImageData(0, 0, 1, 1).data
    const h = (n) => n.toString(16).padStart(2, '0')
    const out = a === 0 ? null : '#' + h(r) + h(g) + h(b) + (a === 255 ? '' : h(a))
    colorCache.set(c, out)
    return out
  }
  const alpha = (hex) => (hex && hex.length === 9 ? parseInt(hex.slice(7), 16) / 255 : 1)

  /* ---------- small parsers ---------- */
  function splitTop(s, sep = ',') {
    const out = []
    let depth = 0, cur = ''
    for (const ch of s) {
      if (ch === '(') depth++
      if (ch === ')') depth--
      if (ch === sep && depth === 0) { out.push(cur.trim()); cur = '' } else cur += ch
    }
    if (cur.trim()) out.push(cur.trim())
    return out
  }
  const px = (v) => (v && v !== 'auto' && v !== 'normal' ? parseFloat(v) : null)
  const COLOR_RE = /(rgba?\([^)]*\)|oklab\([^)]*\)|oklch\([^)]*\)|color\([^)]*\)|#[0-9a-f]{3,8}\b|transparent)/i

  function gradient(str, w, h) {
    const m = str.match(/^(repeating-)?(linear|radial)-gradient\((.*)\)$/s)
    if (!m) return null
    const [, rep, kind, body] = m
    let parts = splitTop(body)
    let angle = 180
    let first = parts[0]
    if (kind === 'linear') {
      if (/^-?[\d.]+deg$/.test(first)) { angle = parseFloat(first); parts = parts.slice(1) }
      else if (/^to /.test(first)) {
        const t = { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270, 'to top right': 45, 'to right top': 45,
          'to bottom right': 135, 'to right bottom': 135, 'to bottom left': 225, 'to left bottom': 225, 'to top left': 315, 'to left top': 315 }
        angle = t[first] ?? 180
        parts = parts.slice(1)
      }
    } else if (!COLOR_RE.test(first) || /circle|ellipse|at /.test(first)) parts = parts.slice(1)
    const stops = []
    for (const p of parts) {
      const cm = p.match(COLOR_RE)
      if (!cm) continue
      const c = col(cm[1]) || '#00000000'
      const pos = p.replace(cm[1], '').trim().split(/\s+/).filter(Boolean)
      if (!pos.length) stops.push({ c, p: null })
      for (const q of pos) stops.push({ c, p: q.endsWith('%') ? parseFloat(q) / 100 : px(q) / (kind === 'linear' ? Math.max(w, h) : Math.max(w, h) / 2) })
    }
    if (stops.length < 2) return stops[0] ? { solid: stops[0].c } : null
    stops.forEach((s, i) => { if (s.p == null) s.p = i / (stops.length - 1) })
    if (rep) return { solid: stops[0].c, repeating: true } // FigCraft has no repeating gradients: use the base tone
    const a = ((angle - 90) * Math.PI) / 180
    const dx = Math.cos(a) / 2, dy = Math.sin(a) / 2
    const st = stops.map((s) => ({ color: s.c, position: Math.max(0, Math.min(1, s.p)) }))
    return kind === 'linear'
      ? { type: 'linearGradient', stops: st, from: [0.5 - dx, 0.5 - dy], to: [0.5 + dx, 0.5 + dy] }
      : { type: 'radialGradient', stops: st }
  }

  function shadows(v) {
    if (!v || v === 'none') return []
    return splitTop(v).map((s) => {
      const cm = s.match(COLOR_RE)
      const c = cm ? col(cm[1]) : '#000000'
      const rest = (cm ? s.replace(cm[1], '') : s).trim()
      const inset = /\binset\b/.test(rest)
      const n = rest.replace('inset', '').trim().split(/\s+/).map(parseFloat)
      return { type: inset ? 'innerShadow' : 'dropShadow', color: c || '#00000000', offset: [n[0] || 0, n[1] || 0], radius: n[2] || 0, spread: n[3] || 0 }
    }).filter((e) => e.color && alpha(e.color) > 0)
  }

  function rotationOf(cs) {
    let deg = 0
    if (cs.rotate && cs.rotate !== 'none') deg += parseFloat(cs.rotate) || 0
    const t = cs.transform
    if (t && t !== 'none') {
      const m = t.match(/matrix\(([^)]*)\)/)
      if (m) {
        const [a, b] = m[1].split(',').map(parseFloat)
        deg += (Math.atan2(b, a) * 180) / Math.PI
      }
    }
    return Math.abs(deg) < 0.05 ? 0 : Math.round(deg * 100) / 100
  }

  /* ---------- naming ---------- */
  const NAMED = /^(sk-|pill|tile|well|hero|feature|project|ruled|tag|stamp|site-|tech|ghost|card|screen|heading|display|wordmark|input|container|reading|step|ai-|body-|contact|serif|section|inverse|zoom)/
  function nameOf(el) {
    const tag = el.tagName.toLowerCase()
    const cls = [...el.classList].filter((c) => NAMED.test(c) && !c.includes(':'))
    const label = el.getAttribute('aria-label')
    let n = tag
    if (el.id) n += '#' + el.id
    if (cls.length) n += '.' + cls.slice(0, 2).join('.')
    if (label) n += ` "${label.slice(0, 40)}"`
    return n
  }

  /* ---------- paint of a box ---------- */
  // A background layer with a pixel size and no-repeat is a small mark (e.g. a knob indicator), not a fill.
  function sizedLayer(cs, i, w, h) {
    const size = splitTop(cs.backgroundSize)[i] || 'auto'
    const rep = splitTop(cs.backgroundRepeat)[i] || 'repeat'
    if (!/no-repeat/.test(rep) || !/px/.test(size)) return null
    const [sw, sh] = size.split(/\s+/).map((v, j) => (v.endsWith('%') ? (parseFloat(v) / 100) * (j ? h : w) : px(v) ?? (j ? h : w)))
    const pos = (splitTop(cs.backgroundPosition)[i] || '0% 0%').split(/\s+/)
    const at = (v, free) => (v.endsWith('%') ? (parseFloat(v) / 100) * free : parseFloat(v) || 0)
    return { x: at(pos[0] || '0%', w - sw), y: at(pos[1] || '50%', h - (sh ?? h)), w: sw, h: sh ?? h }
  }
  function boxStyle(cs, w, h) {
    const s = {}
    const fills = []
    const marks = []
    const bg = col(cs.backgroundColor)
    if (bg) fills.push(bg)
    if (cs.backgroundImage && cs.backgroundImage !== 'none') {
      const layers = splitTop(cs.backgroundImage)
      // CSS paints the first layer on top; FigCraft paints the last fill on top.
      for (let i = layers.length - 1; i >= 0; i--) {
        const g = gradient(layers[i], w, h)
        if (!g) continue
        const mark = sizedLayer(cs, i, w, h)
        if (mark) { marks.push({ ...mark, fill: g.solid || g }); continue }
        if (g.solid) { if (!g.repeating || !fills.length) fills.push(g.solid) } else fills.push(g)
      }
    }
    if (fills.length) s.fills = fills
    if (marks.length) s.marks = marks
    const sides = ['Top', 'Right', 'Bottom', 'Left'].map((d) => ({
      w: cs[`border${d}Style`] === 'none' || cs[`border${d}Style`] === 'hidden' ? 0 : parseFloat(cs[`border${d}Width`]) || 0,
      c: col(cs[`border${d}Color`]),
      dashed: /dash|dot/.test(cs[`border${d}Style`]),
    }))
    const vis = sides.filter((d) => d.w > 0 && d.c)
    if (vis.length) {
      s.stroke = vis[0].c
      if (vis.length === 4 && sides.every((d) => d.w === sides[0].w)) s.strokeWeight = sides[0].w
      else ['Top', 'Right', 'Bottom', 'Left'].forEach((d, i) => (s[`stroke${d}Weight`] = sides[i].c ? sides[i].w : 0))
      if (vis[0].dashed) s.dashes = [4, 4]
    }
    const lim = Math.min(w, h) / 2
    const rad = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'].map((k) => {
      const v = cs[k].split(' ')[0]
      return Math.min(lim, v.endsWith('%') ? (parseFloat(v) / 100) * Math.min(w, h) : parseFloat(v) || 0)
    })
    if (rad.some((r) => r > 0)) s.cornerRadius = rad.every((r) => r === rad[0]) ? rad[0] : rad
    const fx = shadows(cs.boxShadow)
    if (fx.length) s.effects = fx
    const op = parseFloat(cs.opacity)
    if (op < 1) s.opacity = op
    if (cs.overflow !== 'visible' || cs.clipPath !== 'none') s.clip = true
    return s
  }
  const isVisual = (s) => s.fills || s.stroke || s.effects || s.marks
  const WEIGHTS = { 100: 'Thin', 200: 'ExtraLight', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold', 900: 'Black' }
  // Scaled to nothing (e.g. a hover underline at scaleX(0)): not visible at rest.
  const collapsed = (cs) => {
    const m = cs.transform && cs.transform.match(/matrix\(([^)]*)\)/)
    if (!m) return false
    const [a, b, c, d] = m[1].split(',').map(parseFloat)
    return Math.hypot(a, b) < 0.01 || Math.hypot(c, d) < 0.01
  }

  /* ---------- text ---------- */
  function textProps(cs) {
    const fam = cs.fontFamily.split(',')[0].replace(/['"]/g, '').trim()
    const known = { Archivo: 1, Inter: 1, 'Instrument Serif': 1, 'JetBrains Mono': 1 }
    const family = known[fam] ? fam : 'Inter'
    const weight = parseInt(cs.fontWeight, 10) || 400
    const t = { fontFamily: family, fontSize: parseFloat(cs.fontSize) }
    if (family === 'Instrument Serif') t.fontStyle = cs.fontStyle === 'italic' ? 'Italic' : 'Regular'
    else {
      t.fontStyle = WEIGHTS[Math.round(weight / 100) * 100] || 'Regular'
      t.fontVariations = { wght: weight }
      if (family === 'Archivo') t.fontVariations.wdth = parseFloat(cs.fontStretch) || 100
    }
    const lh = px(cs.lineHeight)
    if (lh) t.lineHeight = lh
    const ls = px(cs.letterSpacing)
    if (ls) t.letterSpacing = ls
    const c = col(cs.color)
    if (c) t.fill = c
    if (/underline/.test(cs.textDecorationLine)) t.textDecoration = 'underline'
    if (/line-through/.test(cs.textDecorationLine)) t.textDecoration = 'strikethrough'
    if (cs.textAlign === 'center' || cs.textAlign === 'right') t.textAlign = cs.textAlign
    if (cs.textShadow && cs.textShadow !== 'none') {
      const fx = shadows(cs.textShadow).map((e) => ({ ...e, type: 'dropShadow', spread: 0 }))
      if (fx.length) t.effects = fx
    }
    return t
  }
  function transformText(s, cs) {
    if (cs.textTransform === 'uppercase') return s.toUpperCase()
    if (cs.textTransform === 'lowercase') return s.toLowerCase()
    return s
  }
  function contentWidth(el) {
    const cs = getComputedStyle(el)
    return el.getBoundingClientRect().width - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0) - (parseFloat(cs.borderLeftWidth) || 0) - (parseFloat(cs.borderRightWidth) || 0)
  }
  function textBox(range, pre, s, owner) {
    const rects = [...range.getClientRects()].filter((q) => q.width > 0 && q.height > 0)
    if (!rects.length) return null
    const b = range.getBoundingClientRect()
    const lines = new Set(rects.map((q) => Math.round(q.top))).size
    const wrap = lines > 1 || (pre && /\n/.test(s))
    // Wrapped text gets its block's full measure, so it breaks where the browser breaks it.
    let w = b.width
    let x = b.left
    if (wrap) {
      let blk = owner
      while (blk && getComputedStyle(blk).display === 'inline') blk = blk.parentElement
      const cr = blk.getBoundingClientRect()
      const bcs = getComputedStyle(blk)
      x = cr.left + (parseFloat(bcs.paddingLeft) || 0) + (parseFloat(bcs.borderLeftWidth) || 0)
      w = Math.max(b.width, contentWidth(blk))
    }
    return { x: x + scrollX, y: b.top + scrollY, w, h: b.height, wrap }
  }
  function textLayer(node, cs) {
    const pre = /pre/.test(cs.whiteSpace)
    let s = node.textContent
    if (!pre) s = s.replace(/\s+/g, ' ')
    if (!s.trim()) return null
    const r = document.createRange()
    r.selectNodeContents(node)
    const box = textBox(r, pre, s, node.parentElement)
    if (!box) return null
    // Trim the collapsed edge spaces the browser drops at line starts/ends.
    if (!pre) s = s.trim()
    return { kind: 'text', name: s.slice(0, 40), text: transformText(s, cs), ...box, ...textProps(cs) }
  }

  /* An element whose content is only text and plain inline elements (no box of their own) is one
     text layer with styled runs, e.g. "I'm <b>Alex</b>. I sketch…" or "that <em>think.</em>". */
  function plainInline(el) {
    for (const c of el.children) {
      if (c.tagName === 'BR') continue
      const cs = getComputedStyle(c)
      if (cs.display !== 'inline' || rotationOf(cs) || isVisual(boxStyle(cs, 1, 1)) || !plainInline(c)) return false
    }
    return true
  }
  function richText(el, cs) {
    const pre = /pre/.test(cs.whiteSpace)
    let text = ''
    const runs = []
    const visit = (n) => {
      if (n.nodeType === 3) {
        const pcs = getComputedStyle(n.parentElement)
        let s = n.textContent
        if (!pre) s = s.replace(/\s+/g, ' ')
        if (!pre && text.endsWith(' ') && s.startsWith(' ')) s = s.slice(1)
        if (!s) return
        s = transformText(s, pcs)
        runs.push({ start: text.length, end: text.length + s.length, cs: pcs })
        text += s
      } else if (n.tagName === 'BR') text += '\n'
      else if (n.nodeType === 1 && getComputedStyle(n).display !== 'none') {
        // A margin standing in for a word space (the serif word in headlines) becomes a real space.
        if (parseFloat(getComputedStyle(n).marginLeft) > 0 && text && !/\s$/.test(text)) text += ' '
        n.childNodes.forEach(visit)
      }
    }
    el.childNodes.forEach(visit)
    if (!pre) {
      const lead = text.length - text.trimStart().length
      text = text.trim()
      runs.forEach((r) => ((r.start = Math.max(0, r.start - lead)), (r.end = Math.min(text.length, r.end - lead))))
    }
    if (!text) return null
    const r = document.createRange()
    r.selectNodeContents(el)
    const box = textBox(r, pre, text, el)
    if (!box) return null
    const base = textProps(cs)
    const styled = runs
      .filter((q) => q.end > q.start && q.cs !== cs)
      .map((q) => {
        const p = textProps(q.cs)
        const d = {}
        for (const k of ['fontFamily', 'fontStyle', 'fontSize', 'letterSpacing', 'textDecoration']) if (JSON.stringify(p[k]) !== JSON.stringify(base[k])) d[k] = p[k]
        if (JSON.stringify(p.fontVariations) !== JSON.stringify(base.fontVariations)) d.fontVariations = p.fontVariations ?? null
        if (p.fill !== base.fill) d.textFills = [p.fill]
        return Object.keys(d).length ? { start: q.start, end: q.end, ...d } : null
      })
      .filter(Boolean)
    return { kind: 'text', name: text.slice(0, 40), text, ...box, ...base, runs: styled }
  }

  /* ---------- pseudo elements (decorative ::before/::after) ---------- */
  function pseudo(el, which, box) {
    const cs = getComputedStyle(el, which)
    if (!cs || cs.content === 'none' || cs.content === 'normal' || cs.display === 'none' || collapsed(cs)) return null
    if (cs.position !== 'absolute' && cs.position !== 'fixed') return null
    const bl = parseFloat(getComputedStyle(el).borderLeftWidth) || 0, bt = parseFloat(getComputedStyle(el).borderTopWidth) || 0
    const pw = box.w - bl * 2, ph = box.h - bt * 2
    const L = px(cs.left), R = px(cs.right), T = px(cs.top), B = px(cs.bottom)
    let w = px(cs.width), h = px(cs.height)
    if (w == null) w = pw - (L || 0) - (R || 0)
    if (h == null) h = ph - (T || 0) - (B || 0)
    const x = L != null ? L : R != null ? pw - R - w : 0
    const y = T != null ? T : B != null ? ph - B - h : 0
    if (w <= 0 || h <= 0) return null
    const st = boxStyle(cs, w, h)
    const rot = rotationOf(cs)
    const content = cs.content.replace(/^["']|["']$/g, '')
    const node = { kind: 'frame', name: which, x: box.x + bl + x, y: box.y + bt + y, w, h, rot, ...st, children: [] }
    for (const m of st.marks || []) node.children.push({ kind: 'frame', name: 'mark', x: node.x + m.x, y: node.y + m.y, w: m.w, h: m.h, fills: [m.fill], children: [] })
    delete node.marks
    if (content.trim()) node.children.push({ kind: 'text', name: content, text: content, x: node.x, y: node.y, w, h, wrap: false, ...textProps(cs) })
    return isVisual(st) || node.children.length ? node : null
  }

  /* ---------- walk ---------- */
  function walk(el) {
    if (el instanceof SVGSVGElement) {
      const r = el.getBoundingClientRect()
      const vb = el.viewBox.baseVal
      if (!r.width || !vb || !vb.width) return null
      const paths = [...el.querySelectorAll('path')].map((p) => ({ d: p.getAttribute('d'), fill: col(getComputedStyle(p).fill) })).filter((p) => p.d && p.fill)
      if (!paths.length) return null
      return { kind: 'svg', name: 'svg ' + (el.parentElement?.getAttribute('title') || 'icon'), x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, s: r.width / vb.width, vbx: vb.x, vby: vb.y, paths, children: [] }
    }
    const cs = getComputedStyle(el)
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0 || collapsed(cs)) return null
    const r = el.getBoundingClientRect()
    if (r.width <= 1 && r.height <= 1 && cs.overflow !== 'visible') return null // sr-only
    if (/rect\(0(px)?,? 0(px)?/.test(cs.clip) || /inset\(50%/.test(cs.clipPath)) return null // visually hidden (skip link)
    const rot = rotationOf(cs)
    let w = el.offsetWidth ?? r.width, h = el.offsetHeight ?? r.height
    if (!rot) { w = r.width; h = r.height }
    const cxp = r.left + r.width / 2 + scrollX, cyp = r.top + r.height / 2 + scrollY
    const box = { x: cxp - w / 2, y: cyp - h / 2, w, h }
    const st = boxStyle(cs, w, h)
    const children = []
    const before = pseudo(el, '::before', box)
    if (before) children.push(before)
    for (const m of st.marks || []) children.push({ kind: 'frame', name: 'mark', x: box.x + m.x, y: box.y + m.y, w: m.w, h: m.h, fills: [m.fill], children: [] })
    delete st.marks
    const textNodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).length
    const mixed = textNodes > 1 || (textNodes && el.children.length)
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      const s = el.value || el.placeholder
      if (s) {
        const pcs = el.value ? cs : getComputedStyle(el, '::placeholder')
        const pl = parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth)
        const lh = px(pcs.lineHeight) || parseFloat(pcs.fontSize) * 1.2
        children.push({ kind: 'text', name: el.value ? 'value' : 'placeholder', text: s, x: box.x + pl, y: box.y + (h - lh) / 2, w: w - pl * 2, h: lh, wrap: false, ...textProps(pcs) })
      }
    } else if (mixed && plainInline(el)) {
      const t = richText(el, cs)
      if (t) children.push(t)
    } else for (const n of el.childNodes) {
      if (n.nodeType === 3) {
        const t = textLayer(n, cs)
        if (t) children.push(t)
      } else if (n.nodeType === 1) {
        if (n.tagName === 'BR' || n.tagName === 'SCRIPT') continue
        if (n.tagName === 'IMG') {
          const q = n.getBoundingClientRect()
          children.push({ kind: 'frame', name: 'img', x: q.left + scrollX, y: q.top + scrollY, w: q.width, h: q.height, fills: ['#9a9a9a'], children: [] })
          continue
        }
        const c = walk(n)
        if (c) Array.isArray(c) ? children.push(...c) : children.push(c)
      }
    }
    const after = pseudo(el, '::after', box)
    if (after) children.push(after)

    const name = nameOf(el)
    const boring = !isVisual(st) && !rot && !st.clip && !st.opacity && !el.id && !el.getAttribute('aria-label') && !/\.(sk-|pill|tile|well|tag)/.test(name)
    // A plain wrapper around a single text run becomes that text layer, named after the element.
    if (boring && children.length === 1 && children[0].kind === 'text') return { ...children[0], name: name + ' · ' + children[0].name }
    // Plain wrappers with one child, or nothing at all, collapse away.
    if (boring && children.length <= 1 && !/^(section|nav|footer|header|main|li|a|button|h\d|p|ol|ul)/.test(name)) return children[0] ?? null
    if (!children.length && !isVisual(st)) return null
    return { kind: 'frame', name, x: box.x, y: box.y, w, h, rot, ...st, children }
  }

  const root = document.getElementById('root')
  const page = { w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight, bg: col(getComputedStyle(document.body).backgroundColor) }
  const kids = []
  for (const n of root.children) {
    const c = walk(n)
    if (c) Array.isArray(c) ? kids.push(...c) : kids.push(c)
  }
  return JSON.stringify({ page, children: kids })
})()
