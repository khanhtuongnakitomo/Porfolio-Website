# COMPONENT.md — Digital Whiteboard & Paper Engineering Workshop

> Companion to `DESIGN.md`. House component inventory + verified external resources.
> Research verified 2026-11-08. House kit source: `paper-workshop-component-kit.html` (single-file, pure CSS/SVG, one class block per object, tokens at top).

## 1. Token map (spec → kit variables)

| Spec token | Kit var | Paper | Blueprint (`data-mode="blueprint"`) |
|---|---|---|---|
| `--canvas-bg` | `--bg` | `#FAF8F5` | `#0B253C` |
| `--surface-card` | `--card` | `#FFFFFF` | `#10314E` |
| `--ink-primary` | `--ink` (text/borders) · `--shadow` (offset) | `#18181B` | `#E0F2FE` · `#04101E` |
| `--ink-secondary` | `--ink2` | `#52525B` | `#7DD3FC` |
| `--grid-dot` | `--grid` | `#D4D0C8` | `rgba(125,211,252,.18)` |
| markers | `--marker-blue/orange/red/green` | `#2563EB / #EA580C / #E11D48 / #16A34A` | same |
| stickies | `--sticky-y/o/b` | `#FEF08A / #FED7AA / #BAE6FD` | same |
| tape | `--tape-c1/c2` | `rgba(254,240,138,.72)` / `rgba(250,204,21,.45)` | same |
| wood / cork / manila / kraft / steel | `--wood-*` `--cork-*` `--manila*` `--kraft*` `--steel*` | warm browns/greys | darker variants |

House style: `2px solid var(--ink)` borders + hard offset `4px 4px 0 var(--shadow)`; handwriting tilt −3.5°…+3°. Production fonts: `--hand` → **Shantell Sans** (Vietnamese ✓; Caveat/Kalam/Permanent Marker have **no** VN subset), `--mono` → JetBrains Mono, headings → Space Grotesk.

## 2. House components (custom-built — no free equivalent exists)

| Component | Class block | Key technique |
|---|---|---|
| Corkboard | `.pwk-board` | speckled cork via layered `radial-gradient` dots; plank frame via `border-image: repeating-linear-gradient(115deg,…)` |
| Sticky note | `.pwk-sticky` | corner fold: `linear-gradient(315deg,…)`; tape/pin as absolute children |
| Washi tape | `.pwk-tape` | `repeating-linear-gradient(45deg,…)` translucent stripes + zigzag `clip-path` ends |
| Push pin | `.pwk-pin` | `radial-gradient` sphere + drop shadow |
| Polaroid | `.pwk-polaroid` | white frame + tape strip; inline SVG doodle for the photo |
| Rubber stamp | `.pwk-stamp` | `border: 3px double` + rotate + opacity; grunge upgrade: TornPaper.js filter |
| Ripped note | `.pwk-rip` / `.pwk-rip-solo` | jagged top via multi-point `clip-path:polygon(...)`; **overhanging clips must sit in a wrapper outside the clipped element** |
| Mail / envelope | `.pwk-env` | flap via `clip-path` triangle + `drop-shadow`; airmail stripe `repeating-linear-gradient(45deg,…)`; letter peeking behind body |
| Manila folder | `.pwk-folder` | tab + back + papers + front stack; shadow on front only |
| Spiral sketchbook | `.pwk-sketch` | coil rings = flex column of bordered `<i>`; page stack = `repeating-linear-gradient(180deg,…)`; elastic band |
| Pencil | `.pwk-pencil` | hex facets = 3-stop `linear-gradient(180deg,…)`; wood/lead cones = `clip-path:polygon(0 0,100% 50%,0 100%)` overlapping |
| Tablet | `.pwk-tab` | dark frame + screen with cyan grid + node chips (`--bp-*` hardcoded — screen is always a blueprint) |
| Paperclip | `.pwk-paperclip` | single SVG path, nested arcs, `stroke-linecap:round` |
| Binder clip | `.pwk-binderclip` | SVG trapezoid body + steel mouth rect + two curved wire handles |

## 3. Interaction infrastructure (all MIT unless noted)

| Need | Package | Note |
|---|---|---|
| Drag + resize notes | `react-rnd` | React 19-safe, ~2M dl/wk; rotate/snap: `react-moveable`; reorder stacks: `dnd-kit` |
| Marker strokes | `perfect-freehand` | the tldraw stroke engine; ready surface: `signature_pad` |
| Pan/zoom canvas | `react-zoom-pan-pinch` | DOM whiteboard; `d3-zoom` for real `<canvas>` |
| Floating pill dock | Magic UI Dock | `pnpm dlx shadcn@latest add @magicui/dock` |
| Coord readout | Josh Comeau `useMousePosition` | CC0 |
| Paper ↔ Blueprint toggle | Tailwind v4 `@custom-variant dark` + `[data-theme]` | persistence: `next-themes`; crossfade ref: Wichary "Dark theme in a day" |
| Full whiteboard SDK | `@excalidraw/excalidraw` | MIT, React 19-ready. ⚠️ tldraw is **paid for production** (~$6k/yr, watermark) |
| Red-pen annotations | `rough-notation` + `rough.js` | underline/box/circle/highlight; scribble arrows drawn in code |
| Grid backgrounds | one-liner CSS | dots: `radial-gradient(circle,var(--grid) 1.1px,transparent 1.4px); background-size:20px 20px`; mm paper: layer 20px + 100px `linear-gradient` grids. `bg-grid-*`/`bg-dot-*` are **not** core Tailwind — plugin: `@nauverse/tailwind-dot-grid-backgrounds` (MIT) |

## 4. Ready-made directory (verified live 2026-11-08)

**Structure & shadows** — [neobrutalism.dev](https://www.neobrutalism.dev) (MIT, 64 shadcn/Tailwind v4 comps) · [PaperCSS](https://github.com/papercss/papercss) (ISC)

**Tablet frames** — [devices.css (picturepan2)](https://github.com/picturepan2/devices.css) (MIT, npm stable) · [marvelapp/devices.css](https://github.com/marvelapp/devices.css) (MIT)

**Paper-craft recipes** — sticky note: [Thormeier dev.to](https://dev.to/thormeier/fully-responsive-html-css-sticky-note-4okl) · tape: [Ana Tudor / CSS-Tricks](https://css-tricks.com/glue-cross-browser-responsive-irregular-images-sticky-tape/), [Coding Artist washi](https://codingartistweb.com/2021/10/how-to-create-washi-tape-notes-with-pure-css/) · push pin: [CodePen jayenne](https://codepen.io/jayenne/pen/qrKmer) · polaroid: [WP Tavern recipe](https://wptavern.com/building-a-polaroid-image-block-style) · folder tab: [CodePen uffou](https://codepen.io/uffou/pen/jzzyvB) (shadcn.io manila block is **paid**) · stamp: [StampStudio](https://stampstud.io) (MIT), [MyStampReady](https://mystampready.com/en/constructor) · torn edges: [TornPaper.js](https://github.com/happy358/TornPaper) (MIT), [josfabre pen](https://codepen.io/josfabre/pen/gZKBya), [vkzawa receipt](https://codepen.io/vkzawa/pen/PpNzZj), [generator](https://opdiv.com/2021/02/28/torn-edges-css)

**Desk objects** — wood: [Pietrusky gist](https://gist.github.com/TimPietrusky/5744255) (no license — rewrite, don't paste), [Speckyboy roundup](https://speckyboy.com/css-javascript-snippets-wood-textures/), [corkboard tutorial](https://geeksretreat.wordpress.com/2013/09/04/css3-cork-board-with-sticky-notes/) · paperclip: [ClickNathan](https://clicknathan.com/web-design/css-paper-clip) · sketchbook: [Robleto pen](https://codepen.io/robleto/pen/bGzwxxJ), [Dawn Voh pen](https://codepen.io/dawnvoh/pen/JGrNwa) · pencil: [Kinjal pen](https://codepen.io/kinjalsolanki/pen/vKOGmP), [SVG Repo stationery](https://www.svgrepo.com/collection/stationery-4) (CC0 filter) · envelope: [robsonsilva pen](https://codepen.io/robsonsilva/pen/OWeNRL), [envelope tag](https://codepen.io/tag/envelope) · binder clip: none skeuomorphic (Nodo icon is flat) → custom

**Doodles & icons** — [Open Doodles](https://www.opendoodles.com) + [Open Peeps](https://www.openpeeps.com) (CC0) · [Doodle Ipsum API](https://doodleipsum.com) · [DrawKit](https://www.drawkit.com) (free packs, no attribution) · [Sketchy Icons](https://sketchyicons.com) (MIT, 1756 Lucide-derived) · [Oreo Doodle Icons](https://doodle.oreoui.com) (MIT, animated) · [Excalidraw Libraries](https://libraries.excalidraw.com) (MIT)

**Charts** — [chart.xkcd](https://timqian.com/chart.xkcd/) (MIT, maintained) · roughViz (MIT, stale-but-stable, npm name `rough-viz`)

**Patterns** — [css-pattern.com](https://css-pattern.com) (157 copy-paste patterns) · [Hero Patterns](https://www.heropatterns.com) (CC BY 4.0 — needs credit) · [MagicPattern generator](https://www.magicpattern.design/tools/css-grid-backgrounds)

## 5. Fonts (Google Fonts, VN subset checked)

| Font | Vietnamese | Use |
|---|---|---|
| **Shantell Sans** (variable, 5 axes) | ✓ | handwriting everywhere incl. VN — best single choice |
| Patrick Hand / Mali / Itim / Dancing Script | ✓ | VN-safe alternatives |
| Space Grotesk / JetBrains Mono | ✓ | headings / specs+coords |
| Caveat / Kalam / Permanent Marker / Architects Daughter | ✗ | Latin-only accents only |

## 6. Build-vs-reuse decisions

1. **Reuse as-is:** devices.css (tablet, if reskin acceptable) · neobrutalism.dev (structure) · Excalidraw SDK (canvas) · Open Doodles/Sketchy Icons (assets)
2. **Graft techniques into house kit:** josfabre tear mask · robsonsilva envelope flap animation · Robleto coil rings · Pietrusky wood gradients (rewrite)
3. **Build custom (no free equivalent):** binder clip, skeuomorphic pencil, folder, stamp, tape, pin, corkboard — already in house kit

## 7. Verified dead ends (do not use)

`react-beautiful-dnd` (deprecated) · `react-stickies` (stale) · `@react-latest-ui/react-sticky-notes` (no license) · handyarrows.com (402, unlicensed) · evil-icons.io (domain squatted) · Pietrusky gist as copy-paste code (no license) · tldraw in production without license · `bg-grid-*`/`bg-dot-*` as core Tailwind utilities

> CodePen pens were search-index-confirmed (bot-blocked) — click-test before embedding.
