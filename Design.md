# DESIGN.md — Digital Whiteboard & Paper Engineering Workshop
*(Inspired by Excalidraw, tldraw, Ligne Claire Sketching & Architectural Drafting)*

## 1. Core Philosophy & Vibe
- **The Digital Whiteboard Canvas:** The website is not a static corporate brochure; it is a living, breathing **engineer's whiteboard and drafting table**. Visitors can draw with markers, drag sticky notes, inspect block-by-block schematics, and switch between three site modes: **Paper**, **Hybrid** and **Digital** (Cyanotype Blueprint).
- **Human Vision + AI Hyperboost:** Every visual element reinforces that **a human engineer crafts the vision block by block**, while AI serves as a high-velocity power tool and companion on the workbench.
- **High-Contrast Tactile Craft:** Crisp 2px Indian ink borders, hard offset Neo-brutalist paper shadows (`4px 4px 0px #18181B`), hand-drawn marker annotations, masking tape strips, and tactile sticky notes.
- **Two Worlds, One Desk:** Paper mode is a physical desk full of craft props (cork, tape, pins, pencils, coffee rings). Digital mode is the same desk rebuilt as an engineering workspace (HUD panels, circuit traces, neon, oscilloscopes). Every component is designed once and restyled for both worlds, never duplicated.

---

## 2. Color Tokens (High-Contrast Dual Theme)

### Theme A: Warm Paper Whiteboard (Default)
- `--canvas-bg`: `#FAF8F5` (Warm heavyweight drafting paper / whiteboard)
- `--surface-card`: `#FFFFFF` (Crisp white index card block)
- `--ink-primary`: `#18181B` (Deep charcoal/black marker ink for borders, shadows, and text)
- `--ink-secondary`: `#52525B` (Graphite pencil lead for secondary specs)
- `--grid-dot`: `#D4D0C8` (Dot-matrix & millimeter grid ink)

### Theme B: Cyanotype Blueprint Mode (Toggleable)
- `--canvas-bg`: `#0B253C` (Deep Prussian cyanotype blueprint paper)
- `--surface-card`: `#10314E` (Blueprint schematic block)
- `--ink-primary`: `#E0F2FE` (Chalk white / cyan drafting ink)
- `--ink-secondary`: `#7DD3FC` (Technical cyan measurement lines)
- `--grid-dot`: `rgba(125, 211, 252, 0.18)` (Blueprint millimeter grid)
- **Marker overrides in Blueprint:** `--marker-red` → `#5EEAD4` (teal), `--marker-orange` → `#FB923C`, `--marker-green` → `#4ADE80`. `--marker-blue` and the sticky colours stay the same.

### Workshop Marker & Sticky Accents
- `--marker-blue`: `#2563EB` (Architect's Cobalt Marker — Primary CTA & AI Boost nodes)
- `--marker-orange`: `#EA580C` (Safety Orange Marker — Action highlights & stamps)
- `--marker-red`: `#E11D48` (Red Correction Pen — Handwritten annotations & arrows)
- `--marker-green`: `#16A34A` (Verified Build Stamp — Deployed status)
- `--sticky-yellow`: `#FEF08A` (Classic Canary Sticky Note)
- `--sticky-orange`: `#FED7AA` (Warm Peach Workshop Note)
- `--sticky-blue`: `#BAE6FD` (Blueprint Spec Note)

### Desk Material Tokens
Physical materials, each with a Blueprint counterpart.

| Token | Paper | Blueprint | Used for |
|---|---|---|---|
| `--cork` | `#C99D6C` | `#133A5B` | Cork board base |
| `--cork-dark` | `#A37548` | `#0B2740` | Cork speckle |
| `--cork-light` | `#E2C196` | `#1F5482` | Cork speckle |
| `--frame` | `#6B4423` | `#7DD3FC` | Wooden board frame / header bottom edge |
| `--manila` | `#ECD29E` | `#174468` | Folders and folder tabs |
| `--manila-edge` | `#D6B46F` | `#0F3352` | Folder edge (reserved) |
| `--kraft` | `#CFA877` | `#1D4E78` | Kraft paper, luggage-tag nav note |
| `--rule-blue` | `rgba(59,130,246,0.28)` | `rgba(125,211,252,0.22)` | Ruled lines on index cards, notebook, graph paper |
| `--rule-red` | `rgba(225,29,72,0.45)` | `rgba(251,113,133,0.5)` | Margin / header rule |

### Fixed (non-themed) Colours
- `paper-ink` (`#18181B`): text on anything that stays physically "paper" in every mode (sticky notes, polaroids, nav notes, yellow buttons).
- Push pin heads: red `#E11D48`, blue `#2563EB`, green `#16A34A`, yellow `#EAB308`, orange `#EA580C`, black `#3F3F46`.
- Rosettes: gold `#F59E0B / #FDE68A`, silver `#A1A1AA / #F4F4F5`, blue `#2563EB / #BFDBFE`.
- Brush strokes behind headings (translucent): orange, blue, yellow, green, pink. The colour is picked from a hash of the section ID, so it is stable per section.
- Sketchbook page: `#FBF7EE` cream, cover `#2B2420`. Journey yarn: `#DC2626`.
- Digital HUD props: deep panel `#06182A` / `#04121F`, neon pink `#F472B6`, neon cyan `#22D3EE`.

### Tailwind Aliases
The tokens are exposed as Tailwind colours in `src/index.css`: `canvas`, `surface`, `ink`, `ink-2`, `grid`, `m-blue`, `m-orange`, `m-red`, `m-green`, `s-yellow`, `s-orange`, `s-blue`, `paper-ink`. Fonts: `font-display`, `font-hand`, `font-mono`.

---

## 3. Typography System
- **Structural Headings (`Space Grotesk`):**
  - Bold (700), tight tracking (`-0.03em`). Looks like stenciled architectural block lettering.
  - Hero name: `text-6xl → md:text-8xl`, leading `0.92`, tracking `-0.04em`, with an orange highlighter underline (`.marker-underline`).
  - Section titles: `text-4xl → md:text-5xl`, with a dry-brush paint stroke behind them.
- **Whiteboard Marker & Sticky Notes (`Caveat` / `Kalam`):**
  - Used for margin notes, callout arrows, and draggable sticky notes. Always tilted slightly (`-2deg` to `3deg`) to feel human-authored.
  - In Digital mode, handwriting turns into JetBrains Mono code comments prefixed with `// `.
- **Engineering Specs & Coordinates (`JetBrains Mono`):**
  - Used for live mouse coordinates (`X: 0420 | Y: 0180`), block IDs (`[BLK_01]`), ports, and technical stack tags.
  - Small caps-style labels: `10–11px`, wide tracking (`tracking-widest` / `0.2em`), uppercase.
- **Fonts are loaded from Google Fonts:** Caveat 500/600/700, JetBrains Mono 400/500/700, Space Grotesk 400–700.

---

## 4. Signature UI Components & Workshop Mechanics

### 1. Paper & Index Blocks (Cards)
- **Borders:** `2px solid var(--ink-primary)`
- **Shadow:** Hard offset shadow `4px 4px 0px var(--ink-primary)`. Cards are static (no hover lift); only buttons (`.btn-ink`) lift on hover, see section 9.
- **Accents:** Masking tape strips (`.tape-masking`, `rgba(240, 226, 180, 0.82)`) or other tapes from section 6, push pins, or `[+]` corner registration pins.

### 2. Interactive Whiteboard Canvas & Floating Dock (tldraw / Excalidraw Style)
- **Bottom Pill Toolbar:** Floating dock with `Select/Drag (V)`, `Marker Draw (P)`, `Add Sticky Note (N)`, `Ink Color Swatches`, `Clear Ink` and `Background (B)`.
- **Direct Canvas Drawing:** HTML5 Canvas overlay allowing visitors to sketch arrows, circle things, or leave doodles directly on the portfolio.
- **Ink swatches:** ink, blue, orange, red, green (read live from the theme tokens, so strokes recolour when the mode changes). Line width `3px`, round caps, smoothed with quadratic curves. Picking a swatch also switches to the Marker tool. Swatches are hidden below `sm`.
- **Strokes are stored in page coordinates**, so they scroll with the content. Ink is cleared when the visitor changes page.
- **Tooltips:** hover shows a bordered mono label with the shortcut, e.g. `Marker (P)`.
- **Keyboard shortcuts:** `V` / `Esc` select, `P` marker, `N` new sticky note, `B` cycle background. Ignored while typing in a field.

### 3. Block-by-Block Schematics
- Projects are never shown as generic laptop mockups. Each project is a **pinned engineering schematic** with input/output ports (`O--->`) and a toggle between **"Visual Block Diagram"** and **"Architecture Spec"**.
- **Block kinds:** `io` (canvas background), `human` (white surface), `ai` (cobalt `m-blue`, white text, sparkle icon, `· AI` suffix), `store` (canary yellow). Each block is labelled `BLK_01`, `BLK_02`, ...
- **Connectors:** `O──▶` horizontally on desktop, vertical `O │ ▼` on mobile.
- **Spec view:** a dashed-divider key/value table plus a `PORTS` list.
- **Status tag:** `● DEPLOYED` (green) or `● IN BETA` (blue).
- **Packaging:** each schematic is a sheet inside a manila folder with a labelled tab (`SCH_01` + handwritten name). The fastener rotates per card: paper clip → binder clip → two strips of duct tape.

### 4. Sticky Notes
- 200px wide, random tilt (−2° to 3°), colours cycle yellow → orange → blue.
- Header bar is the drag handle (`NOTE_01`, grip icon, `×` to remove); body is a Caveat textarea with the placeholder "Leave a note for me...".
- Fixed paper colours (`.sticky-note`: `#18181B` text, 2px border, `4px 4px` shadow) in every mode; in Digital mode they become translucent cyan HUD annotations with a blur.
- **Draggable props:** any element wrapped in `Draggable` can be nudged while the Select tool is active. It scales to `1.03` while dragging and eases back with a `0.2s` transition.

### 5. Background Paper Stock
Six page backgrounds, chosen from the dock popover (`BACKGROUND // PAPER STOCK`) or cycled with `B`. The choice is remembered in `localStorage` (`wb-bg`).

| ID | Label | Pattern |
|---|---|---|
| `dots` | Dot grid (default) | 1.2px dots every 22px |
| `grid` | Graph paper | 110px major + 22px minor grid |
| `lined` | Notebook | 32px ruled lines + red margin at 72px |
| `cross` | Crosshairs | `+` marks every 44px |
| `iso` | Isometric | 30° isometric grid |
| `plain` | Plain paper | soft radial vignette from the top |

The pattern is painted on a fixed, viewport-sized layer that follows the scroll position (cheaper than one huge full-page layer).

---

## 5. Site Modes (Paper / Hybrid / Digital)

| Mode | `data-theme` | Look |
|---|---|---|
| **Paper** (default) | `paper` | Physical desk: cork board header, craft props, tilted elements, handwriting |
| **Hybrid** | `hybrid` | Personal story stays on paper; the engineering sections (Process, Projects, Skills) switch to the digital workspace |
| **Digital** | `blueprint` | Everything is the Cyanotype engineering workspace |

### Digital transformation rules
These apply to the whole page in Digital mode and to `[data-zone='digital']` sections in Hybrid mode.
- **Craft props disappear:** anything with `.craft` (tape, clips, pencils, doodles, coffee rings, brush strokes, hand-drawn arrows) is hidden. Anything with `.digital-only` (neon signs, tablet, chips, oscilloscope, circuit traces) appears instead.
- **Nothing is tilted:** all rotations are removed so everything snaps square to the grid.
- **Papers become HUD panels:** `.paper`, `.index-card`, `.graph-sheet`, `.notebook`, `.folder`, `.sketchbook`, `.airmail`, `.polaroid` get an 80% translucent surface, a 1px cyan border (`rgba(125,211,252,0.4)`), a 2px radius, a soft cyan glow, and **HUD corner brackets** (14px cyan L-shapes on each corner). Masks (torn edges, perforations) are removed.
- **Handwriting becomes code comments:** `.font-hand` switches to JetBrains Mono, and paragraphs/spans get a `// ` prefix.
- **Push pins become connection nodes:** square, cyan-bordered, glowing, with a filled centre.
- **Buttons (`.btn-ink`):** 1px cyan border, mono uppercase 13px, no offset shadow; hover is a cyan glow instead of a lift.
- **Highlighter underline** becomes a thin cyan rule with a text glow. **Section titles** get a glowing cyan bar underneath.
- **Images** are tinted cyan (greyscale → sepia → hue-rotate). Photo placeholders become dark blue scans.
- **Postage stamp** becomes an ID chip; **ruler** becomes cyan tick marks; **journey board** becomes a gridded HUD panel with a solid glowing cyan signal line instead of red yarn.

### Hybrid zones
- A digital zone is a dark full-width band with a 22px cyan grid, **torn paper edges** (zig-zag) top and bottom, and the label `// SCREEN MODE · ENGINEERING` in the top-right corner.
- The Hybrid header is a white paper strip with highlighter tabs (active tab = canary yellow with a blue underline). The loader draws in blue ink and reads "sketching + compiling...".

### Mode picker
Three icon buttons (pen = Paper, layers = Hybrid, CPU = Digital). In Paper mode it lives on a pinned white control card on the cork header; in Hybrid/Digital it is a mono segmented control labelled `PAPER / HYBRID / DIGITAL` (labels shown from `lg`). Switching plays the loader and an "unroll" sound.

---

## 6. Desk Props Library

### Paper world (`.craft`, hidden in Digital)
- **Push pins:** glossy round head with a highlight and a `2px 3px` drop shadow, six colours.
- **Tapes:** `masking` (cream `rgba(240,226,180,0.82)`), `duct` (grey gradient), `washi-red` (diagonal stripes), `washi-blue` (white polka dots), `washi-green` (vertical stripes). 96×26px, only the short ends are torn.
- **Paper clip** and **binder clip** (SVG, ink outline + steel fill).
- **HB pencil** (yellow body, pink eraser, "HB · WORKSHOP" stamp).
- **Spiral binding**, **punch holes**, **ruler** (cream with cm ticks and numbers, used above the footer).
- **Rosette ribbons** (gold / silver / blue, with a label like `1ST`, `2ND`, `WIN`, `MVP`). In Digital mode they become hexagonal mono badges.
- **Postage stamp** with a perforated edge, and a red circular postmark.
- **Decoration:** dry-brush strokes, coffee rings, paint splatters, doodles (`star`, `spiral`, `squiggle`, `bolt`, `bulb`), hand-drawn arrows and circles.
- **Rubber stamp** (`HAND-CRAFTED`, orange, 3px border, −10°); clicking it plays a stamp sound.

### Paper surfaces
- `.paper`: white card, 2px ink border, 4px offset shadow.
- `.index-card`: ruled card with a red header rule at 38px and blue lines every 24px, 3px shadow.
- `.graph-sheet`: 18px blue grid, 4px shadow.
- `.notebook`: blue lines every 32px, red margin at 52px, **torn bottom edge**, punch holes.
- `.folder` + `.folder-tab`: manila folder with a rounded tab.
- `.sketchbook`: dark hardcover with two cream pages (`.sb-left` / `.sb-right`) shaded toward the gutter, wire binding, black elastic band and a red ribbon bookmark. The pages stack on mobile.
- `.airmail`: red/blue diagonal-striped envelope border.
- `.cork`: three layers of speckle dots on `--cork`.
- **Sketch boxes:** hand-drawn boxes with uneven border radii and small tilts (used in the Process section).

### Digital world (`.digital-only`, shown only in Digital / Hybrid zones)
- **Neon sign** (tube text in Caveat with a coloured glow, hanging from two wires): "open for work", "let's build".
- **Tablet** showing a build dashboard (bar chart, sparkline, `P95 / UPTIME / TESTS`, `PASS`).
- **Circuit traces** (PCB lines with solder nodes), **chip** (`AI-01`, `PRJ-03`, `SKL-08`, `AWD-04`), **oscilloscope** (`SIGNAL // CH1`).

---

## 7. Page Structure & Navigation

### Routing
A hash router (`#/`, `#/projects`, `#/skills`, `#/credentials`, `#/experience`) so the site works on any static host. Links can target a section, e.g. Contact → `/` + `#contact`.

### Overview page (`/`), in order
1. **Intro / About** `[BLK_01]` — hero name, role line with the circled "power tool", bio, CTAs ("See my projects", "Grab a marker (P)"), quick facts card (years, shipped, awards, certifications), availability dot and language tags. Right side: pinned polaroid, rubber stamp, two draggable sticky notes.
2. **My journey so far** `[BOARD_01]` — framed cork board with polaroids, sticky notes and index cards placed absolutely on desktop and joined by sagging red yarn; a simple 2-column grid on mobile.
3. **The workbench** `[BLK_02]` — 4-step process (Vision → Blocks → Hyperboost (AI, blue) → Ship (VERIFIED stamp)) drawn on a sketchbook spread.
4. **Projects** `[BLK_03]` — 3 compact folders.
5. **Skills** `[BLK_04]` — top 8 skills on a graph sheet.
6. **Awards** `[BLK_05]` — 2 award cards.
7. **Certificates** `[BLK_06]` — 3 certificates.
8. **Experience** `[BLK_07]` — 2 entries on a torn notebook page.
9. **Contact** `[BLK_08]` — airmail envelope.

In Hybrid mode, sections 3–5 sit inside one digital zone.

### Full pages
- `/projects`: all schematics + **"From the sketchbook"** side projects (pinned index cards with code / live icon buttons).
- `/skills`: every skill group on its own graph sheet, plus draggable soft-skill sticky notes ("ALSO ON THE BENCH →").
- `/credentials`: all awards + all certificates.
- `/experience`: full log.
- Each full page starts with a **back bar** (`← OVERVIEW / PAGE`) and ends with a **page outro** card ("Like what you see? Let's build something together." + "Get in touch").

### Preview → full page
Every preview ends with an **Explore** bar: `SHOWING 3 OF 9` on the left, an "Explore all …" button on the right.

### Headers
- **Paper:** sticky cork-board header with a wooden bottom frame. Logo = pinned mini polaroid + name on masking tape (name shown from `2xl`). Navigation items are **pinned paper notes**, each a different material: About = sticky note, Projects = manila folder, Skills = graph paper, Credentials = kraft luggage tag, Contact = envelope. Notes are tilted; the active one straightens and gets a red hand-drawn circle. Right side: pinned control card (sound switch + mode picker).
- **Digital:** translucent blurred tab bar. Logo = photo + `NAME_IN_CAPS` + green status dot "WORKSPACE ONLINE". Tabs are numbered (`01 About`), the active one shows `[Projects]`.
- Navigation scrolls horizontally on small screens with the scrollbar hidden.

### Section label pattern
`SectionLabel` = masking-tape ID chip (`[BLK_03]`, tilted −2°) + big heading with a brush stroke behind it + optional red handwritten note on the right ("pulled from the filing cabinet").

### Footer
Ruler strip, then `© YEAR NAME · DRAFTED BY HAND, SPED UP BY AI` and `SHEET 01 OF 01 · SCALE 1:1` in mono.

### Live coordinates
Fixed bottom-left readout `X: 0420 | Y: 0180` (page coordinates, zero-padded to 4 digits). Shown from `xl` only.

---

## 8. Section Content Patterns
- **Intro stats card:** one `.paper` card held by two red washi strips, "quick facts" in red handwriting, 4 big numbers in a 2×2 (mobile) / 4-column grid with light dividers.
- **Journey items:** `photo` (polaroid, project photo or "PROJECT PHOTO" placeholder), `sticky`, `card` (index card labelled `MILESTONE`). Year always in red mono. Each item gets a push pin. A "to be continued..." taped note sits at the bottom.
- **Skills:** level shown as 5 small blocks (filled ink; filled blue for AI skill groups) + `n/5`. AI groups get a sparkle icon.
- **Awards:** paper card with a pin, a rosette, `YEAR · ORG`, title, detail, and an orange rubber-stamp place label (`1ST PLACE`, `WINNER`...), each card slightly tilted.
- **Certificates:** paper card with double-line inner border, crossed washi tape on both top corners, a round green seal (`AWS`...), `ISSUED` / `ID` rows, a green `VERIFY` link and "signed ~ initials" in handwriting.
- **Experience:** checklist on a notebook page: red check, `WHEN` in mono, role in bold with `@ company` in blue, detail in handwriting.
- **Contact:** airmail envelope with a drawn flap, `PAR AVION · AIRMAIL` header, postage stamp with the portrait (`WORKSHOP POST · 25¢`), city postmark, `TO: / FROM:` lines, big heading ending in a blue "blueprint.", email button (blue) + "Leave a sticky note (N)" button (yellow), social links, and "coffee's on me" in red.

---

## 9. Buttons & Links
- **`.btn-ink`:** 2px ink border, `3px 3px` shadow. Hover: lift `-2px, -2px` with a `5px 5px` shadow. Active: press `+2px, +2px` with a `1px 1px` shadow. Transition `0.12s`.
  - Primary: `bg-m-blue` + white bold text. Secondary: `bg-surface`. Note action: `bg-s-yellow` + `paper-ink`.
- **Text links:** mono, uppercase, 2px underline with 4px offset, turn blue on hover, often with an `↗` icon (`OPEN SCHEMATIC`, `REQUEST CASE STUDY`, social links).
- **Icon buttons:** 32px square, 2px ink border, invert to ink on hover.
- **Tags:** 2px bordered mono chips, 11px; neutral (ink), blue or green tone.

---

## 10. Loader & Transitions
- A full-screen loader plays on **first open (1.9s)**, on **every page change (1.15s)** and on **every mode change (1.4s)**. The content swaps halfway, while the screen is covered.
- **Paper:** a pencil sketches a light bulb stroke by stroke (glass, filament, screw base, then orange rays), the bulb fills canary yellow with a warm glow, and the caption changes from "sketching an idea..." to "got an idea!". A bordered progress bar and `%` count sit underneath.
- **Digital:** a plotter crosshair draws the bulb in thin glowing cyan; the bulb fills translucent cyan; caption `COMPILING WORKSPACE` → `WORKSPACE READY`.
- **Hybrid:** the pencil draws in blue ink; caption "sketching + compiling...".
- Easing is ease-in-out so the tool settles at the end, then the loader fades out over 300ms.
- **Reduced motion:** with `prefers-reduced-motion`, the loader runs in 250ms.
- Theme colours fade with `0.35s` background/colour transitions.

---

## 11. Sound Design
All sounds are generated live with the Web Audio API from filtered noise and oscillators (no audio files).

| Sound | When |
|---|---|
| `flip` (two quick paper swishes) | Nav click, diagram/spec toggle, background change, removing a note |
| `unroll` (big sheet turning) | Mode change |
| `tick` (small click) | Dock tools, swatches, digital tabs, starting a drag |
| `tap` (paper set down) | Dropping a dragged element |
| `stamp` (heavy thunk) | Clicking the HAND-CRAFTED stamp |
| `peel` (sticky note peel) | Adding a sticky note |
| `erase` (three scrubs) | Clear ink |
| `sketch` (continuous marker scratch, louder when the pen moves faster) | Drawing, and the loader pencil |

- Sound is **on by default** and toggled from the header (slide switch in Paper, `SND:ON/OFF` button in Digital). The choice is saved in `localStorage` (`wb-sound`).
- The loader only plays sound after the visitor has interacted with the page (browser autoplay rules).

---

## 12. Responsive & Accessibility Notes
- Content width: `max-w-6xl`, `px-5` gutters. Sections use `py-24` on the overview and `py-16` on full pages, and `scroll-mt-28` so they clear the sticky header.
- Many decorative props only appear from `sm` / `md` / `lg` / `xl` so mobile stays clean. The journey board and the sketchbook switch to stacked layouts on small screens.
- All decorative SVGs and props are `aria-hidden` and `pointer-events-none`.
- Nav uses `aria-current="page"`; the mode picker is a `radiogroup`; the sound control is a `switch`; the diagram/spec toggle is a `tablist`; the loader is a `status` live region.
- The selection highlight is canary yellow with ink text.
- Content (profile, projects, skills, awards, certificates, journey, experience, side projects) lives in `src/data.ts`. To add a portrait or project photos, import an image from `src/assets/` and set `photo`.
