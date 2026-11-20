/* Injected into each page by scripts/check-site.mjs. Returns { fail: [], warn: [] }.
 * Every check is a deterministic DOM/CSS rule. Sources for the "AI default" rules are in QUALITY.md. */
((KNOWN_PATHS, viewportWidth) => {
  const fail = []
  const warn = []

  /* ---------- helpers ---------- */
  const visible = (el) => {
    if (el.closest('.sr-only, .sr-only-focusable, [aria-hidden="true"]')) return false
    const cs = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0
  }
  const where = (el) => {
    const parts = []
    for (let e = el; e && e !== document.body && parts.length < 3; e = e.parentElement) {
      let p = e.tagName.toLowerCase()
      if (e.id) p += '#' + e.id
      const cls = [...e.classList].filter((c) => !c.includes(':') && !c.includes('[')).slice(0, 2)
      if (cls.length) p += '.' + cls.join('.')
      parts.unshift(p)
    }
    return parts.join(' > ')
  }
  const snippet = (s, i, n = 40) => s.slice(Math.max(0, i - n), i + n).replace(/\s+/g, ' ').trim()
  const parseColor = (c) => {
    const m = c && c.match(/rgba?\(([^)]+)\)/)
    if (!m) return null
    const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(Number)
    return { r, g, b, a }
  }
  const colorsIn = (s) => (s.match(/rgba?\([^)]+\)/g) || []).map(parseColor).filter(Boolean)
  const hsl = ({ r, g, b }) => {
    r /= 255; g /= 255; b /= 255
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2
    if (max === min) return { h: 0, s: 0, l }
    const d = max - min
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
    return { h: h * 60, s, l }
  }
  const isGray = ({ r, g, b }) => Math.max(r, g, b) - Math.min(r, g, b) < 24
  const lum = ({ r, g, b }) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
  }
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
    return (x + 0.05) / (y + 0.05)
  }
  const over = (top, bottom) => ({
    r: top.r * top.a + bottom.r * (1 - top.a),
    g: top.g * top.a + bottom.g * (1 - top.a),
    b: top.b * top.a + bottom.b * (1 - top.a),
    a: 1,
  })
  const once = new Set()
  const add = (list, key, msg) => {
    if (once.has(key)) return
    once.add(key)
    list.push(msg)
  }

  const all = [...document.body.querySelectorAll('*')].filter((e) => !(e instanceof SVGElement) || e instanceof SVGSVGElement)
  const shown = all.filter(visible)

  // Elements that directly hold visible text.
  const textEls = shown.filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))

  /* ---------- 1. Typefaces LLM tools default to ---------- */
  const BANNED_FONTS = /^(inter|inter tight|instrument serif|space grotesk|geist|poppins|dm sans|plus jakarta sans|manrope|outfit)$/i
  for (const el of textEls) {
    const fam = getComputedStyle(el).fontFamily.split(',')[0].replace(/['"]/g, '').trim()
    if (BANNED_FONTS.test(fam)) add(fail, 'font:' + fam, `Typeface "${fam}" is an AI-default font (at ${where(el)})`)
    else if (!document.fonts.check(`16px "${fam}"`)) add(warn, 'fallback:' + fam, `Font "${fam}" did not load; text falls back to a system font`)
  }

  /* ---------- 2. Purple / violet, gradient text, glass, glows, coloured edge borders ---------- */
  for (const el of shown) {
    const cs = getComputedStyle(el)
    const colors = [cs.color, cs.backgroundColor, cs.borderTopColor, ...colorsIn(cs.backgroundImage).map((c) => `rgb(${c.r},${c.g},${c.b})`)]
    for (const c of colors) {
      const p = parseColor(c)
      if (!p || p.a === 0) continue
      const { h, s, l } = hsl(p)
      if (h >= 250 && h <= 300 && s > 0.35 && l > 0.2 && l < 0.85) add(fail, 'purple:' + c, `Purple/violet ${c}, the most recognised AI-UI colour (at ${where(el)})`)
    }
    if (cs.backgroundClip === 'text' || cs.webkitBackgroundClip === 'text') add(fail, 'gradtext:' + where(el), `Gradient-filled text (at ${where(el)})`)
    if (/blur/.test(cs.backdropFilter || '')) add(warn, 'glass:' + where(el), `Glassmorphism backdrop blur (at ${where(el)})`)
    for (const sh of (cs.boxShadow || '').split(/,(?![^(]*\))/)) {
      const col = parseColor(sh)
      const blur = (sh.replace(/rgba?\([^)]+\)/, '').match(/-?[\d.]+px/g) || []).map(parseFloat)[2] || 0
      if (col && col.a > 0.15 && !isGray(col) && blur >= 16) add(warn, 'glow:' + where(el), `Coloured glow shadow (at ${where(el)})`)
    }
    const side = ['Left', 'Top'].find((d) => parseFloat(cs[`border${d}Width`]) >= 3 && cs[`border${d}Style`] !== 'none')
    if (side) {
      const others = ['Top', 'Right', 'Bottom', 'Left'].filter((d) => d !== side).every((d) => parseFloat(cs[`border${d}Width`]) === 0)
      const col = parseColor(cs[`border${side}Color`])
      if (others && col && !isGray(col)) add(warn, 'edge:' + where(el), `Coloured ${side.toLowerCase()} edge border on a card (at ${where(el)})`)
    }
  }

  /* ---------- 3. All-caps labels ---------- */
  const caps = textEls.filter((el) => {
    const t = el.innerText.trim()
    const cs = getComputedStyle(el)
    if (t.length < 4) return false
    if (cs.textTransform === 'uppercase') return /[a-z]/i.test(t)
    const letters = t.replace(/[^a-zA-Z]/g, '')
    return letters.length >= 6 && letters === letters.toUpperCase() && /\s/.test(t)
  })
  if (caps.length > 3) fail.push(`${caps.length} all-caps labels (allowed: 3). First: "${caps[0].innerText.trim().slice(0, 40)}" at ${where(caps[0])}`)
  else caps.forEach((el) => warn.push(`All-caps text "${el.innerText.trim().slice(0, 40)}" at ${where(el)}`))

  /* ---------- 4. Template layouts: label above the H1, numbered step rows, stat banners ---------- */
  const h1s = [...document.querySelectorAll('h1')]
  if (h1s.length !== 1) fail.push(`Page has ${h1s.length} <h1> elements (need exactly 1)`)
  if (h1s[0]) {
    const prev = h1s[0].previousElementSibling
    if (prev && visible(prev) && prev.innerText.trim().length < 90) warn.push(`Small label/badge directly above the H1: "${prev.innerText.trim().slice(0, 50)}"`)
  }
  const numbered = textEls.filter((el) => /^0?[1-9]\.?$/.test(el.innerText.trim()) && !el.closest('button, [role="group"]'))
  if (numbered.length >= 3) warn.push(`Numbered step sequence (${numbered.map((e) => e.innerText.trim()).join(', ')}), a common template pattern`)
  const bigNums = textEls.filter((el) => /^[\d.,+%×xkKmM]+$/.test(el.innerText.trim()) && parseFloat(getComputedStyle(el).fontSize) >= 32)
  const groups = new Map()
  for (const el of bigNums) {
    const k = el.parentElement?.parentElement
    groups.set(k, (groups.get(k) || 0) + 1)
  }
  for (const [k, n] of groups) if (n >= 3) warn.push(`Stat banner: ${n} big numbers in a row (at ${where(k)})`)

  /* ---------- 5. Copy: AI writing tells ---------- */
  const labels = [...document.querySelectorAll('[aria-label],[title],img[alt]')].map((e) => e.getAttribute('aria-label') || e.getAttribute('title') || e.getAttribute('alt')).join('\n')
  const copy = document.body.innerText + '\n' + labels + '\n' + document.title + '\n' + (document.querySelector('meta[name=description]')?.content || '')
  const PHRASES = [
    'not just', "isn't just", "it's not about", 'delve', 'leverage', 'seamless', 'cutting-edge', 'cutting edge', 'passionate', 'elevate',
    'empower', 'unlock', 'harness', 'robust', 'synergy', 'game-changer', 'game changer', 'world-class', 'innovative', "in today's", 'tapestry',
    'meticulous', 'supercharge', 'next-level', 'revolutioni', 'dive into', 'deep dive', 'crafted', 'hyper', 'power tool', 'lorem ipsum', 'figma make',
    'look no further', 'take it to the next', 'thrilled', 'testament',
  ]
  for (const p of PHRASES) {
    const i = copy.toLowerCase().indexOf(p)
    if (i >= 0) fail.push(`Copy uses "${p}": "${snippet(copy, i)}"`)
  }
  for (const m of copy.matchAll(/—/g)) add(fail, 'emdash:' + m.index, `Em dash in copy: "${snippet(copy, m.index)}"`)
  for (const m of copy.matchAll(/[←-⇿⌀-⏿☀-➿⬀-⯿]|\p{Extended_Pictographic}/gu)) {
    if (m[0] === '©') continue
    add(fail, 'glyph:' + m[0], `Decorative glyph "${m[0]}" in copy: "${snippet(copy, m.index)}"`)
  }

  /* ---------- 6. Accessibility basics ---------- */
  if (!document.documentElement.lang) fail.push('<html> has no lang attribute')
  const ids = new Map()
  document.querySelectorAll('[id]').forEach((e) => ids.set(e.id, (ids.get(e.id) || 0) + 1))
  for (const [id, n] of ids) if (n > 1) fail.push(`Duplicate id "${id}" (${n} times)`)
  document.querySelectorAll('img').forEach((img) => !img.hasAttribute('alt') && fail.push(`Image without alt text: ${img.src.slice(-50)}`))
  document.querySelectorAll('a[href], button').forEach((el) => {
    const name = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || el.querySelector('img')?.alt || '').trim()
    if (!name) fail.push(`${el.tagName.toLowerCase()} without an accessible name at ${where(el)}`)
  })
  document.querySelectorAll('input, select, textarea').forEach((el) => {
    const labelled = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || (el.id && document.querySelector(`label[for="${el.id}"]`)) || el.closest('label')
    if (!labelled) fail.push(`Form field without a label at ${where(el)}`)
  })
  let lastLevel = 0
  document.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((h) => {
    const lvl = +h.tagName[1]
    if (lastLevel && lvl > lastLevel + 1) warn.push(`Heading level jumps from h${lastLevel} to h${lvl} at "${h.innerText.trim().slice(0, 30)}"`)
    lastLevel = lvl
  })

  // Contrast (WCAG AA): text colour against the nearest painted background (gradients: their first colour).
  const bgOf = (el) => {
    const layers = []
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e)
      const c = parseColor(cs.backgroundColor)
      // A solid background colour wins; a gradient only counts when there is no solid colour behind it
      // (a thin decorative stripe must not be read as the whole background). With layered gradients, a faint
      // texture layer (e.g. brushed-metal lines at 7% white) sits over an opaque one: read the opaque colour.
      const gs = c && c.a >= 1 ? [] : colorsIn(cs.backgroundImage)
      const grad = gs.find((g) => g.a >= 1) ?? gs[0]
      if (grad && grad.a > 0) layers.push(grad)
      if (c && c.a > 0) layers.push(c)
      if (layers.some((l) => l.a >= 1)) break
    }
    return layers.reverse().reduce((acc, l) => over(l, acc), { r: 255, g: 255, b: 255, a: 1 })
  }
  for (const el of textEls) {
    // Hidden or inert UI (e.g. the Work dock before it slides in) is not read, so it can't fail contrast.
    if (el.closest('[aria-hidden="true"], [inert]')) continue
    const cs = getComputedStyle(el)
    let fg = parseColor(cs.color)
    if (!fg) continue
    let op = 1
    for (let e = el; e; e = e.parentElement) op *= parseFloat(getComputedStyle(e).opacity)
    if (op === 0) continue
    const bg = bgOf(el)
    fg = over({ ...fg, a: fg.a * op }, bg)
    const size = parseFloat(cs.fontSize)
    const large = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700)
    const r = ratio(fg, bg)
    if (r < (large ? 3 : 4.5)) add(fail, 'contrast:' + where(el), `Low contrast ${r.toFixed(2)}:1 (needs ${large ? 3 : 4.5}) for "${el.innerText.trim().slice(0, 30)}" at ${where(el)}`)
  }

  // Touch targets (WCAG 2.2 AA, 24x24), skipping links inside running text.
  document.querySelectorAll('a[href], button, input').forEach((el) => {
    if (!visible(el) || getComputedStyle(el).display === 'inline') return
    const r = el.getBoundingClientRect()
    if (r.width < 24 || r.height < 24) add(warn, 'target:' + where(el), `Small tap target ${Math.round(r.width)}x${Math.round(r.height)} at ${where(el)}`)
  })

  /* ---------- 7. Layout ---------- */
  // Mobile emulation can widen innerWidth to fit overflowing content.
  const scrollWidth = document.documentElement.scrollWidth
  if (scrollWidth > viewportWidth + 1) fail.push(`Page scrolls sideways: ${scrollWidth}px wide in a ${viewportWidth}px window`)
  const clipped = (el) => {
    for (let e = el.parentElement; e; e = e.parentElement) if (getComputedStyle(e).overflowX !== 'visible') return true
    return false
  }
  for (const el of shown) {
    const r = el.getBoundingClientRect()
    if ((r.right > viewportWidth + 2 || r.left < -2) && !clipped(el)) add(fail, 'off:' + where(el), `Element sticks out of the window (${Math.round(r.left)} to ${Math.round(r.right)}px) at ${where(el)}`)
  }

  /* ---------- 8. Links ---------- */
  let placeholders = 0
  document.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href')
    if (href === '#' || href === '') placeholders++
    else if (href.startsWith('#/')) {
      if (!KNOWN_PATHS.includes(href.slice(1).split('?')[0])) fail.push(`Link to unknown page ${href} ("${a.innerText.trim()}")`)
    } else if (href.startsWith('#') && !document.getElementById(href.slice(1))) fail.push(`Link to missing anchor ${href}`)
  })
  if (placeholders) warn.push(`${placeholders} placeholder links (href="#"): fill in real URLs in src/data.ts`)

  return { fail, warn }
})
