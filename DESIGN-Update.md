# Concrete Editorial — Style Reference
> A developer museum with a serif voice. Concrete-gray canvas, vertically compressed display type that ends in one elegant serif-italic word, sharp content tiles, pill-shaped controls, and exactly two colour hits: a switched-on accent and one featured stage.

**Theme:** light by default · dark variant available (V5 Night) · optional layers: **Studio** (skeuomorphic objects, §18) and **Pixel** (8-bit, §19)
**Version:** 1.2 · 2026-11 (12 palettes · Studio layer · Pixel layer)
**Lineage:** Osmo (foundation) × Subframe (serif voice, hairline frames, tech strip). See the Style Lab canvas for side-by-side renders.

> **v1.3 changes (2026-11-15). These override the rest of this document; full rules in `QUALITY.md`.**
> - **No serif-italic accent word.** Research on AI design tells names it explicitly. Headlines use one face; a quieter second clause sits on its own line in `--text-2`.
> - **No Inter or Instrument Serif.** Archivo for everything (condensed for display, normal width for text); JetBrains Mono for dates and IDs only.
> - **No purple.** `--feature` is vermilion (`#c43d18`).
> - **No all-caps mono stamps.** Labels are sentence case.
> - **Studio objects:** the AI console, knobs, RUN key and shortcut chord were removed; the hero object is an ID card on a lanyard. The flat "editorial" style switch was removed.
> - **Structure:** About (the landing page) · Projects (personal and competition, with prizes) · Journey (work, study, certificates, milestones) · Life (beyond code). "Contact me" scrolls to the contact section on any page. Skills have no ratings; the numbered Process section and the stats row were removed.
> - **Nav** is not sticky and has no bar behind it.

---

## 1. Visual Theme & Atmosphere

Concrete Editorial is a personal portfolio for a software engineer who builds AI systems. It reads like a typeset exhibition catalogue for software. The page is a flat, cool concrete gray. Headlines are set in a condensed grotesque, tall and stamped, with line-height under 1.0, and each one ends in a single Instrument Serif italic word that adds a human, handwritten-feeling flourish.

The system runs on restraint and contrast:
- **Two type voices:** machine-stamped condensed sans for statements, flowing serif italic for the one word that carries feeling.
- **Two shape families:** sharp 2–5px corners on everything that holds content; full pills on everything you press.
- **Two colour hits per screen:** an **accent** that "switches on" the primary action, and a **feature** surface reserved for the single most important project.
- **One dark close:** the page ends in an inverse block, so the rhythm reads *quiet concrete → loud colour → quiet concrete → dark close*.

Mood words: **stamped, editorial, confident, engineered, a little cheeky.**
It is not: soft SaaS, glassy, gradient-washed, illustrated or playful-cute.

**Density:** compact inside components, generous between sections (80px).

---

## 2. Design Principles

1. **Type does the talking.** The headline is the hero image. Never put a stock image, 3D render or gradient where a sentence can go.
2. **One serif word per headline.** It's punctuation, not a style. Never two, never a whole sentence.
3. **Sharp holds, round presses.** Content: 2–5px. Controls: pill. Nothing in between.
4. **Colour is a switch, not a paint.** Accent only on the primary action and the AI highlight. Feature only on the featured project.
5. **Show the work.** Real screenshots in dark wells, never mockup illustrations.
6. **Human first, then the model.** Copy and diagrams always make clear which part you built and which part is AI.

---

## 3. Color

### 3.1 Semantic tokens

Every component uses these 18 role tokens, never raw hex. Swap a palette by swapping token values (§15).

| Token | Role |
|---|---|
| `--canvas` | Page background |
| `--surface` | Tiles, hero frame fill, raised panels |
| `--line` | Hairline dividers, tile borders, tech-strip rules |
| `--frame` | Hero frame border, stronger outlines |
| `--text` | Primary text, nav border, ruled-list rules, icons |
| `--text-2` | Secondary body text, eyebrows |
| `--stamp` | Mono metadata, tech strip, footer stamp |
| `--well` | Screenshot wells, dark product screens |
| `--on-well` | Text on wells |
| `--well-muted` | Mono labels on wells |
| `--inverse` | Secondary pill, contact block |
| `--on-inverse` | Text on inverse |
| `--inverse-surface` | Inputs inside the inverse block |
| `--inverse-line` | Input borders inside the inverse block |
| `--accent` | **Primary action fill**, AI highlight, featured tag |
| `--on-accent` | Text on accent |
| `--feature` | **Featured project card surface** (one per page) |
| `--on-feature` | Text on feature |

### 3.2 Default palette — V1 Volt Lab

| Name | Value | Token | Role |
|---|---|---|---|
| Concrete | `#f4f4f4` | `--canvas` | Page |
| Ash | `#eaeaea` | `--surface` | Tiles, frames, inputs |
| Bone | `#e1e1e1` | `--line` | Hairlines |
| Smoke | `#b8b8b8` | `--frame` | Frame border |
| Ink | `#201d1d` | `--text` | Text, rules |
| Graphite | `#4f4c4c` | `--text-2` | Secondary text |
| Stamp Gray | `#666262` | `--stamp` | Mono labels (darkened from Osmo's `#7a7a7a` to pass AA at 11px) |
| Obsidian | `#151313` | `--well` · `--inverse` | Screens, secondary pill, contact block |
| Concrete | `#f4f4f4` | `--on-well` · `--on-inverse` | Text on dark |
| Smoke | `#b8b8b8` | `--well-muted` | Labels on dark |
| Ink | `#201d1d` | `--inverse-surface` | Inputs on dark |
| Graphite | `#4f4c4c` | `--inverse-line` | Input borders on dark |
| **Volt** | `#a1ff62` | `--accent` | Primary pill, AI highlight |
| Ink | `#201d1d` | `--on-accent` | Text on volt |
| **Ultraviolet** | `#6840ff` | `--feature` | Featured project |
| Concrete | `#f4f4f4` | `--on-feature` | Text on ultraviolet |

### 3.3 Contrast (V1, measured)

| Pair | Ratio | Use |
|---|---|---|
| text / canvas | 15.2 | Body, headlines |
| text-2 / canvas | 7.7 | Secondary text |
| stamp / canvas | 5.5 | 11px mono |
| stamp / surface | 5.0 | Mono on tiles |
| on-accent / accent | 13.5 | Button labels |
| on-feature / feature | 5.1 | Feature card text |
| on-inverse / inverse | 16.8 | Contact block |
| well-muted / well | 9.3 | Labels on screens |

**Rule:** volt on concrete is only 1.1:1, so a volt pill is identified by its **label**, not its edge. Never use volt as text, an icon or a thin line on the light canvas.

### 3.4 Usage rules
- At most **two chromatic colours per screen** (accent + feature).
- Accent appears on: the nav CTA, the hero primary pill, the AI step highlight, tags on the feature card, and the contact submit. Nowhere else.
- Feature appears once per page.
- Never tint large backgrounds with the accent.
- Status, if ever needed: use text + an icon in `--text`; don't introduce green or red.

---

## 4. Typography

### 4.1 Families

| Role | Family | Fallback | Weights | Why |
|---|---|---|---|---|
| **Display** | **Archivo** at `font-stretch: 62%` | Inter Tight, system-ui | 500 (600 for the nav wordmark) | Free variable grotesk with a width axis; condensed cut stands in for Osmo's Haffer XH. Vietnamese supported |
| **Serif accent** | **Instrument Serif** *italic* | Georgia | 400 | The one human word per headline (Subframe's signature) |
| **Body / UI** | **Inter** | system-ui | 400, 500, 700 | Workhorse sans with tight tracking |
| **Mono** | **JetBrains Mono** | ui-monospace | 400 | Metadata stamps; Vietnamese supported |

> **Vietnamese:** Archivo, Inter and JetBrains Mono cover Vietnamese. Instrument Serif is Latin-only: when the serif word is Vietnamese, swap it for **Newsreader italic** or **EB Garamond italic**, keeping the same size and tracking.

**Loading:**
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..700&family=Inter:wght@400;500;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
```

### 4.2 Type scale

| Role | Family | Weight | Desktop | Mobile | Line height | Tracking | Token |
|---|---|---|---|---|---|---|---|
| display | Archivo 62% | 500 | 132px | 64px | 0.85 | −0.06em | `--text-display` |
| display-serif | Instrument Serif *it.* | 400 | 140px | 68px | 0.80 | −0.03em | `--text-display-serif` |
| contact-display | Archivo 62% | 500 | 112px | 56px | 0.90 | −0.05em | `--text-contact` |
| heading | Archivo 62% | 500 | 80px | 48px | 0.95 | −0.05em | `--text-heading` |
| heading-serif | Instrument Serif *it.* | 400 | 84px | 50px | 0.90 | −0.02em | `--text-heading-serif` |
| heading-sm | Archivo 62% | 500 | 64px | 40px | 1.00 | −0.04em | `--text-heading-sm` |
| card-title | Archivo 62% | 500 | 48px | 36px | 1.00 | −0.03em | `--text-card-title` |
| screen-title | Archivo 62% | 500 | 44px | 32px | 0.95 | −0.03em | `--text-screen-title` |
| wordmark | Archivo 62% | 600 | 26px | 22px | 1.00 | −0.03em | `--text-wordmark` |
| body-lg | Inter | 400 | 19px | 17px | 1.25 | −0.02em | `--text-body-lg` |
| body | Inter | 400 | 16px | 16px | 1.30 | −0.01em | `--text-body` |
| title | Inter | 500 | 16px | 16px | 1.30 | −0.01em | `--text-title` |
| step | Inter | 700 | 19px | 17px | 1.20 | −0.01em | `--text-step` |
| ui | Inter | 700 | 15–16px | 15px | 1.00 | −0.01em | `--text-ui` |
| strip | Inter | 700 | 18px | 15px | 1.00 | −0.01em | `--text-strip` |
| tag | Inter | 700 | 12px | 12px | 1.00 | 0 | `--text-tag` |
| stamp | JetBrains Mono | 400 | 11px | 11px | 1.00 | 0 (UPPERCASE) | `--text-stamp` |

Fluid implementation: `font-size: clamp(64px, 9.2vw, 132px)` for display, and the same pattern for every display role.

### 4.3 Rules
- **Line-height below 1.0 on every condensed size.** The compression is load-bearing; never normalise it to 1.2.
- **Negative tracking scales with size:** −0.06em at 132px, −0.03em at 44–48px, −0.01em at body.
- **Serif word:** always italic, always the **last** word (or two) of a display or heading line, always 4–6% larger than the condensed sans around it.
- Never set the condensed face below 22px (wordmark) or for paragraphs.
- Body is Inter 400 (tight tracking makes 400 dense enough on concrete).
- Mono is for facts only: years, stacks, IDs, versions. Always UPPERCASE, max 6 words.
- Numerals in stamps: JetBrains Mono. Numbers in text: Inter with `font-variant-numeric: tabular-nums`.

---

## 5. Spacing & Layout

### 5.1 Spacing scale (4px base)

| Token | 4 | 8 | 10 | 12 | 14 | 16 | 18 | 24 | 28 | 40 | 48 | 64 | 80 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `--space-*` | 1 | 2 | — | 3 | — | 4 | — | 6 | 7 | 10 | 12 | 16 | 20 |

Use `10px` only for frame padding and `14px` only for button vertical padding.

### 5.2 Grid & container
- **Container:** `max-width: 1200px`, side padding 24px (16px mobile).
- **Grid:** 12 columns, 16px gutter.
- **Section gap:** 80px desktop / 56px mobile.
- **Hero:** two columns, `1.25fr 1fr`, aligned to the bottom (`align-items: end`).
- **Project row:** 3 equal columns, featured card first.
- **Process:** two columns, `1fr 1.4fr`: heading left, ruled list right.

### 5.3 Page rhythm (homepage)
1. Pill nav (top 20px)
2. Split hero, 30px under the nav
3. Tech strip, full container width
4. Selected work: heading + 3-column row
5. How I work: heading + ruled list
6. Inverse contact block
7. Footer

---

## 6. Shape (Radius Philosophy)

Two families only. Mid-range radii (6–24px) are **forbidden**.

| Family | Value | Token | Applies to |
|---|---|---|---|
| Sharp | 2px | `--radius-well` | Screenshot wells, images |
| Sharp | 5px | `--radius-tile` | Tiles, cards, hero frame, inputs, contact block |
| Pill | 1600px | `--radius-pill` | Buttons, nav, tags, AI highlight |

Sharp = content, machine-cut. Pill = something a finger presses.

> Studio layer (§18) adds one physical family, **Object (10–34px)**, used only on keycaps (10–16px), fields (12px), the sticker lid (28px) and devices (34px). Tiles and images keep 2/5px.

---

## 7. Depth & Elevation

The system is **flat**: no drop shadows, no blur, no glass, no gradients.

> Exception: with the **Studio layer** on (§18), physical objects (keys, fields, devices, disks, stickers) use the §18.4 light model. Type, tiles and sections stay flat.

| Level | Surface | Token | How it separates |
|---|---|---|---|
| 0 | Page | `--canvas` | — |
| 1 | Tile / frame | `--surface` + 1px `--line` | One tonal step + hairline |
| 2 | Accent | `--accent` | Colour |
| 3 | Feature | `--feature` | Colour |
| 4 | Inverse / well | `--inverse` / `--well` | Value flip |

Borders are always 1px. The nav and ruled list use `--text` for their lines; tiles use `--line`; the hero frame uses `--frame`.

---

## 8. Components

States apply everywhere: **hover** (150ms), **active**, **focus-visible** (2px `--text` outline, 3px offset; on dark surfaces `--on-inverse`), **disabled** (40% opacity, `cursor: not-allowed`).

### 8.1 Floating pill nav
- **Anatomy:** wordmark · links · CTA.
- 1px `--text` border, pill radius, `--canvas` fill, padding `8px 8px 8px 22px`, no shadow. Sticky at `top: 16px`; on scroll it gains `background: color-mix(in srgb, var(--canvas) 85%, transparent); backdrop-filter: blur(8px)`. That blur is the only one allowed.
- Wordmark: `wordmark` style. Links: Inter 700 15px `--text`; hover shows a 2px underline 4px below; active page gets `aria-current="page"` plus a permanent underline.
- CTA: primary pill (8.2), "Get in touch".
- **Mobile (<768px):** wordmark + CTA + a "Menu" ghost pill that opens a full-screen `--canvas` sheet with links in `heading` style.

### 8.2 Primary pill (accent)
- `--accent` fill, `--on-accent` text, Inter 700 16px, padding `14px 24px` (nav: `12px 20px`), min-height 44px, pill.
- Hover: `filter: brightness(0.95)`, plus a 2px `--text` inset ring on light palettes. Active: `translateY(1px)`. Disabled: 40%.
- **One per section.** Labels are verbs: "See my work", "Get in touch", "Say hi".

### 8.3 Secondary pill (inverse)
- `--inverse` fill, `--on-inverse` text, same metrics. Hover: `opacity: 0.88`.
- Used beside the primary ("Download CV"). Never alone as the main action.

### 8.4 Ghost link
- Inter 500–700 14–16px `--text`, no underline; hover shows a 2px underline that slides in from the left (150ms). Footer and inline navigation.

### 8.5 Tag
- `--accent` fill, `--on-accent` text, Inter 700 12px UPPERCASE, padding `4px 10px`, pill. Content: stack items joined with " · " (max 3).
- Outline variant (on tiles): transparent, 1px `--text` border, JetBrains Mono 11px.

### 8.6 Mono stamp
- JetBrains Mono 11px UPPERCASE `--stamp` (on dark: `--well-muted`). Pattern: `CATEGORY · DETAIL · YEAR`. Examples: `PRJ-01 · LIVE DEMO`, `FEATURED · 2026`.

### 8.7 Hero
- **Left:** stamp eyebrow → display headline ending in a serif word ("I build systems that *think.*") → `body-lg` in `--text-2` (max 500px, two lines) → primary + secondary pills, 10px apart.
- **Right:** hero frame (8.8).
- Bottom-aligned columns. Mobile: frame moves below the buttons at full width; display drops to 64px.

### 8.8 Hero frame (from Subframe)
- 1px `--frame` border, 5px radius, 10px padding, `--surface` fill, wrapping a 2px-radius `--well` screen, 380px tall (240px mobile).
- The screen holds a stamp top-left (`--well-muted`) and a `screen-title` bottom-left (`--on-well`), or a real autoplaying, muted product video.

### 8.9 Tech strip (from Subframe)
- A full-width row of tool names in `strip` style, `--stamp` colour, `justify-content: space-between`, between 1px `--line` rules, 22px vertical padding. Text only, no logos. 6–8 items. Mobile: horizontal scroll with snap, edges faded with a mask.

### 8.10 Section heading
- `heading` style ending in a `heading-serif` word ("Selected *work*"). Left-aligned. 28px gap to content. Optional stamp above it.

### 8.11 Featured project card
- `--feature` fill, `--on-feature` text, 5px radius, 24px padding, min-height 380px.
- Stamp (`FEATURED · YEAR`) → `card-title` → 2-line `body` → tag pushed to the bottom (`margin-top: auto`).
- Hover: the whole card is the link; the title gets a 2px underline. No lift or shadow.
- **One per page.** Always first in the project row.

### 8.12 Project tile
- `--surface` fill, 1px `--line` border, 5px radius, 16px padding, 12px gap.
- 220px `--well` screenshot (2px radius) → `title` (one line, "Name — what it does") → stamp `STACK · STACK · YEAR`.
- Hover: border switches to `--text`, and the screenshot scales to 1.02 inside the well (overflow hidden, 200ms).

### 8.13 Ruled list (process / experience)
- Rows separated by 1px `--text` rules (top on every row, bottom on the last). Grid `60px 1fr 2fr`, 16px gap, 18px vertical padding.
- Columns: stamp number · `step` name · `body` in `--text-2`.
- The AI step's name sits in an accent pill highlight (`padding: 0 8px`). Only one row is highlighted.
- Reused for experience: years · role @ company · one-line lesson.

### 8.14 Inverse contact block
- `--inverse` fill, `--on-inverse` text, 5px radius, padding `64px 48px` (40px 20px mobile), centred.
- `contact-display` headline ending in a serif word ("Let's build *something.*") → inline form: email input (8.15) + primary pill "Say hi". Optional mono line under it: `REPLY WITHIN 24H`.

### 8.15 Input
- On canvas: `--surface` fill, 1px `--text` border. On inverse: `--inverse-surface` fill, 1px `--inverse-line` border.
- 5px radius, padding `12px 14px`, Inter 400 15px, min-height 44px.
- Placeholder in `--stamp`/`--well-muted`. Focus: 2px outline in `--accent` on dark, `--text` on light. Error: helper text below in `--text`, prefixed with "⚠", plus `aria-invalid`.
- Always a real `<label>` (visually hidden if needed).

### 8.16 Footer
- Mono stamp left (`© YEAR NAME · REV x.y`), ghost links right (GitHub, LinkedIn, Email). No border; 32px bottom padding.

### 8.17 Case-study page parts
- **Cover:** stamp, display headline with a serif word, a 3-item meta row (Role · Timeline · Stack) as mono stamps, then a full-width hero frame.
- **Body:** 680px reading column of Inter 400 18px/1.6, with `heading-sm` subheads.
- **Figure:** a hero frame plus a mono caption `FIG. 01 · …`.
- **Pull quote:** `heading-sm` with a serif word, a 1px `--text` rule above, left-aligned.
- **Metrics row:** 3 columns, each a number in `card-title` style and a stamp label. Real numbers only.
- **Architecture:** on a `--well` screen. Human-built boxes outlined in `--on-well`, AI boxes filled with `--accent` and `--on-accent` text, wires dashed in `--well-muted`.
- **Next project:** a full-width inverse block with the next title in `heading` style.

### 8.18 Code block
- `--well` fill, 5px radius, 20px padding, JetBrains Mono 14px/1.65 `--on-well`. Comments in `--well-muted` italic; keywords in `--accent` (dark palettes) or `--on-well` bold (light accents). Filename stamp top-left. Copy button: an inverse ghost pill, top-right.

---

## 9. Iconography & Imagery

- **Imagery:** screenshot-first. Real product UI, game captures and terminal output sit inside dark wells. Short muted autoplay loops (≤8s, no sound) are fine in the hero frame.
- **No:** stock photos, 3D renders, abstract gradients, illustrations, emoji.
- **Portrait:** optional, on the About page only, in a 5px frame, monochrome or natural.
- **Icons:** Lucide at 1.5px stroke, 16–20px, `currentColor`. Use sparingly: arrows (→ ↗), play, copy, external. Most UI is text-only.
- **Glyphs in copy:** `→ ↗ ·` only.

---

## 10. Motion

| Token | Value | Use |
|---|---|---|
| `--dur-fast` | 150ms | Hover colour, underline slide |
| `--dur-base` | 200ms | Screenshot zoom, menu open |
| `--dur-reveal` | 600ms | Headline reveal on first view |
| `--ease` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | All |

Patterns:
- **Headline reveal:** each display line slides up 24px and fades in, staggered 60ms, once on load. The serif word arrives last.
- **Hover:** colour, underline or a subtle inner image zoom. Never lift a card or add a shadow.
- **Page transitions:** a 200ms crossfade.
- No parallax, scroll-jacking, cursor followers, marquee speed tricks or confetti.
- `prefers-reduced-motion: reduce` → all transitions at 0ms, reveals disabled.

---

## 11. Responsive Behaviour

| Breakpoint | Width | Changes |
|---|---|---|
| Desktop | ≥1024px | As specified |
| Tablet | 768–1023px | Hero stacks (frame below); project row becomes 2 columns, feature card spans both; process heading goes above the list |
| Mobile | <768px | One column; nav collapses to wordmark + CTA + Menu; display 64px, heading 48px; tech strip scrolls; ruled list becomes `40px 1fr` with the description under the name; contact padding 40/20 |

Display sizes are fluid via `clamp()` between the mobile and desktop values in §4.2. Touch targets are at least 44×44px everywhere.

---

## 12. Accessibility

- All text pairs pass **WCAG AA** in every palette (ratios in §3.3 and §15).
- Accent fills are identified by their label; never rely on the accent alone to show state or meaning.
- Focus: visible 2px outline with a 3px offset on every interactive element, coloured to contrast with its surface (see 8.15).
- Semantics: `<nav aria-label="Main">`, one `<h1>` per page, sections with headings, real `<button>`/`<a>`/`<label>`.
- Featured card: the whole card is one `<a>` with an accessible name equal to the project title.
- Images: meaningful screenshots get `alt` text describing what's on screen; decorative wells use `alt=""`.
- Language: set `lang="vi"` or `lang="en"` on the page, and on the serif word if it switches language.
- Reduced motion respected (§10).

---

## 13. Content & Voice

- **Voice:** first person, plain, confident, a little dry. Short sentences.
- **Headlines:** one claim plus one serif word that adds feeling. "I build systems that *think.*" "Selected *work*." "Let's build *something.*"
- **Project titles:** "Name — what it does", under 6 words after the dash.
- **Descriptions:** two lines max. Say what you built and what the model does.
- **Stamps:** facts only, UPPERCASE, with " · " separators.
- **Numbers:** real or `[n]`. Never invent metrics.
- **Placeholders** in drafts: `[Your Name]`, `[Project]`, `[City]`, `[n]`.

---

## 14. Do's and Don'ts

### Do
- End every display headline with one Instrument Serif italic word.
- Keep condensed display line-height between 0.80 and 1.00, with negative tracking.
- Use sharp 2–5px corners for content and pills for controls.
- Use the accent only on the primary action and the AI highlight; the feature colour only on the featured project.
- Show real screenshots in dark wells.
- Close every page with the inverse contact block.

### Don't
- Don't use 6–24px radii, drop shadows, gradients or glassmorphism (exceptions: the nav blur, and Studio-layer objects in §18).
- Don't use more than two chromatic colours on a screen.
- Don't set paragraphs in the condensed face, or display text in Inter.
- Don't use the serif for more than one word or phrase per heading.
- Don't put accent-coloured text on the canvas.
- Don't add handwritten annotations, emoji or illustrations.

---

## 15. Palette Variations

Same layout and components; only the 18 tokens change. Every text pair below passes AA (measured). All twelve are rendered on the Style Lab canvas.

### V1 · Volt Lab (default)
The original. The most memorable; a lab-instrument feel.
`canvas #f4f4f4 · surface #eaeaea · line #e1e1e1 · frame #b8b8b8 · text #201d1d · text-2 #4f4c4c · stamp #666262 · well #151313 · on-well #f4f4f4 · well-muted #b8b8b8 · inverse #151313 · on-inverse #f4f4f4 · inverse-surface #201d1d · inverse-line #4f4c4c · accent #a1ff62 · on-accent #201d1d · feature #6840ff · on-feature #f4f4f4`
Contrast: text 15.2 · stamp 5.5 · on-accent 13.5 · on-feature 5.1 · on-inverse 16.8.

### V2 · Blueprint (recommended)
Connects Mix B to your Codex identity: blueprint blue means "act here / AI", and a deep blueprint panel is the feature.
`canvas #f4f4f4 · surface #eaeaea · line #e1e1e1 · frame #b8b8b8 · text #1a1c20 · text-2 #4a4f58 · stamp #5d636d · well #0e2a52 · on-well #e8efff · well-muted #a9bfe6 · inverse #0e2a52 · on-inverse #e8efff · inverse-surface #13345f · inverse-line #3d5f8f · accent #2453d4 · on-accent #ffffff · feature #0e2a52 · on-feature #e8efff`
Contrast: text 15.5 · stamp 5.5 · on-accent 6.4 · on-feature 12.4 · on-inverse 12.4. Blue also passes as text on the canvas (5.9), so links may be blue in this palette.

### V3 · Signal Orange + Deep Teal
Warmer and more energetic; the orange reads like a safety switch on lab equipment.
`canvas #f4f4f4 · surface #eaeaea · line #e1e1e1 · frame #b8b8b8 · text #1c1b1b · text-2 #4f4c4c · stamp #666262 · well #151313 · on-well #f4f4f4 · well-muted #b8b8b8 · inverse #0b3d39 · on-inverse #f4f4f4 · inverse-surface #0f4f4a · inverse-line #3f7a74 · accent #ff5b29 · on-accent #1c1b1b · feature #0b5c55 · on-feature #f4f4f4`
Contrast: text 15.6 · on-accent 5.5 · on-feature 7.1 · on-inverse 11.0.

### V4 · Warm Paper + Highlighter
Softer and more editorial: warm paper, a yellow-highlighter accent and a burnt-orange feature. Closest to a printed notebook.
`canvas #f3efe6 · surface #e9e3d6 · line #ddd5c4 · frame #b5ab98 · text #1f1b16 · text-2 #57504a · stamp #6b6258 · well #1f1b16 · on-well #f3efe6 · well-muted #b5ab98 · inverse #1f1b16 · on-inverse #f3efe6 · inverse-surface #2b261f · inverse-line #5a5248 · accent #ffd23f · on-accent #1f1b16 · feature #c2410c · on-feature #ffffff`
Contrast: text 14.9 · stamp 5.2 (4.7 on surface) · on-accent 11.9 · on-feature 5.2.

### V5 · Night (dark mode)
Same system in the dark. The contact block flips to light, so the page still ends on a value change.
`canvas #111110 · surface #1c1b1a · line #2a2928 · frame #3a3836 · text #f4f4f4 · text-2 #b8b8b8 · stamp #9a9794 · well #000000 · on-well #f4f4f4 · well-muted #9a9794 · inverse #f4f4f4 · on-inverse #111110 · inverse-surface #e6e6e6 · inverse-line #b8b8b8 · accent #a1ff62 · on-accent #111110 · feature #6840ff · on-feature #f4f4f4`
Contrast: text 17.2 · stamp 6.5 · on-accent 15.3 · on-feature 5.1. Volt also passes as text here (15.3), so accent links are allowed in V5 only.

### V6 · Monochrome
No chromatic colour at all; the serif word and the type carry everything. Use it as a fallback or for a printed CV.
`canvas #f4f4f4 · … (as V1) · accent #201d1d · on-accent #f4f4f4 · feature #151313 · on-feature #f4f4f4`

### V7 · Forest Lab (sage + amber)
Calm and very readable: a sage-gray canvas, amber switch and forest-green feature. Feels like a well-kept lab notebook.
`canvas #eef0ea · surface #e2e6dd · line #d6dbcf · frame #aab3a0 · text #1a1f1a · text-2 #4a5249 · stamp #5b6459 · well #142019 · on-well #eef0ea · well-muted #a9b5a8 · inverse #142019 · on-inverse #eef0ea · inverse-surface #1f2e25 · inverse-line #4a5c50 · accent #ffb347 · on-accent #1a1f1a · feature #1f5f3f · on-feature #eef0ea`
Contrast: text 14.6 · stamp 5.4 · on-accent 9.4 · on-feature 6.6.

### V8 · Hot Magenta + Plum
Loud and fashion-editorial: hot-magenta switch with ink text, deep plum feature and contact block.
`canvas #f4f4f4 · surface #eaeaea · line #e1e1e1 · frame #b8b8b8 · text #1d1a1f · text-2 #4f4a52 · stamp #645f68 · well #151316 · on-well #f4f4f4 · well-muted #b8b8b8 · inverse #2b1a5c · on-inverse #f4f4f4 · inverse-surface #3a2774 · inverse-line #6b5aa8 · accent #ff2e95 · on-accent #1d1a1f · feature #2b1a5c · on-feature #f4f4f4`
Contrast: text 15.7 · on-accent 5.0 · on-feature 13.6 · on-inverse 13.6.

### V9 · Electric Cobalt + Lime card
The roles swapped: an electric-cobalt button with white text, and a **lime featured card** with ink text. Very techy.
`canvas #f4f4f4 · surface #eaeaea · line #e1e1e1 · frame #b8b8b8 · text #16181d · text-2 #4a4e57 · stamp #5d626c · well #101320 · on-well #f4f4f4 · well-muted #aab0c2 · inverse #101320 · on-inverse #f4f4f4 · inverse-surface #1a1f33 · inverse-line #4a5170 · accent #244cff · on-accent #ffffff · feature #d4ff3a · on-feature #16181d`
Contrast: text 16.1 · on-accent 5.9 · on-feature 15.4. Cobalt passes as link text on the canvas (5.4).

### V10 · Terracotta Studio
Warm, crafted and calm: terracotta switch on cream, a deep green-black feature and contact block. Claude-adjacent warmth.
`canvas #f5f1ea · surface #ebe5da · line #e0d8ca · frame #bdb2a0 · text #22201d · text-2 #57524b · stamp #6a645b · well #22201d · on-well #f5f1ea · well-muted #bdb2a0 · inverse #2f3a33 · on-inverse #f5f1ea · inverse-surface #3b4840 · inverse-line #6b7a70 · accent #d97757 · on-accent #1a1715 · feature #2f3a33 · on-feature #f5f1ea`
Contrast: text 14.4 · stamp 5.2 (4.7 on surface) · on-accent 5.7 · on-feature 10.5.

### V11 · Midnight Blueprint (dark V2)
Dark Blueprint, the night twin of V2: navy canvas, light-blue switch, cobalt feature. Use V2 + V11 as your light/dark pair.
`canvas #0b1424 · surface #111d33 · line #1c2a45 · frame #2a3b5c · text #e8efff · text-2 #a9bfe6 · stamp #8ea4cc · well #050b16 · on-well #e8efff · well-muted #8ea4cc · inverse #e8efff · on-inverse #0b1424 · inverse-surface #d6e0f5 · inverse-line #8ea4cc · accent #7fa8ff · on-accent #0b1424 · feature #2453d4 · on-feature #ffffff`
Contrast: text 16.0 · stamp 7.3 · on-accent 7.9 · on-feature 6.4. The accent passes as text (7.9), so blue links are allowed.

### V12 · Arcade (games, dark)
Dark and playful for your games side: violet-black canvas, arcade-yellow switch, hot-pink feature.
`canvas #14111f · surface #1e1a2e · line #2b2541 · frame #3d3560 · text #f3f0ff · text-2 #c2bbdf · stamp #a49cc9 · well #0a0814 · on-well #f3f0ff · well-muted #a49cc9 · inverse #f3f0ff · on-inverse #14111f · inverse-surface #e2ddf5 · inverse-line #a49cc9 · accent #ffe14d · on-accent #14111f · feature #ff3d7f · on-feature #14111f`
Contrast: text 16.6 · stamp 7.2 · on-accent 14.3 · on-feature 5.5.

**Choosing:** V2 if you want one consistent identity across Codex and this site · V1 if you want to be remembered · V5 if your audience lives in dark mode. Light/dark pairs (`prefers-color-scheme`): **V2 + V11** (recommended), V1 + V5. If games are central to your story, try V12.

---

## 16. Agent Prompt Guide

**Quick colour reference (V1):** bg `#f4f4f4` · surface `#eaeaea` · line `#e1e1e1` · text `#201d1d` · text-2 `#4f4c4c` · stamp `#666262` · accent `#a1ff62` (ink text) · feature `#6840ff` (light text) · inverse `#151313`.

**System prompt to paste into an AI coding tool:**
> Build UI following DESIGN.md "Concrete Editorial". Use only the semantic tokens in §3.1. Display text is Archivo at font-stretch 62%, weight 500, line-height < 1, negative tracking, and every display or heading line ends in one Instrument Serif italic word. Content containers have 5px radius (2px for images); every button, tag and nav is a pill. No shadows, gradients or radii between 6 and 24px. Accent only on primary actions and the AI highlight; feature colour only on the single featured project.

**Layers:** add the §18.11 prompt for the skeuomorphic Studio version, or §19 for an 8-bit page.

**Component prompts:**
1. *Hero:* two columns (1.25fr / 1fr, bottom-aligned). Left: JetBrains Mono 11px uppercase eyebrow in `--text-2`; Archivo 62% 500 132px/0.85 −0.06em "I build systems that" + Instrument Serif italic 140px "think."; Inter 19px `--text-2` subline; accent pill "See my work" + inverse pill "Download CV". Right: 1px `--frame` border, 5px radius, 10px `--surface` padding around a 380px `--well` screen with a stamp and a 44px condensed title.
2. *Project row:* 3 columns, 16px gap. First: `--feature` card, 5px radius, 24px padding, stamp, 48px condensed title, 2-line text, accent tag at the bottom. Others: `--surface` tiles with a 1px `--line` border, 220px well, 16px Inter title, mono stamp.
3. *Process:* heading "Drafted by hand, *sped up* by AI." left; ruled list right (1px `--text` rules, `60px 1fr 2fr`), step 03 "Instrument" in an accent pill.
4. *Contact:* `--inverse` block, 5px radius, 64px/48px padding, centred 112px condensed "Let's build" + serif "something."; email input + accent pill "Say hi".

---

## 17. Quick Start

### 17.1 CSS (all palettes)
```css
:root, [data-palette="volt"] {
  --canvas:#f4f4f4; --surface:#eaeaea; --line:#e1e1e1; --frame:#b8b8b8;
  --text:#201d1d; --text-2:#4f4c4c; --stamp:#666262;
  --well:#151313; --on-well:#f4f4f4; --well-muted:#b8b8b8;
  --inverse:#151313; --on-inverse:#f4f4f4; --inverse-surface:#201d1d; --inverse-line:#4f4c4c;
  --accent:#a1ff62; --on-accent:#201d1d; --feature:#6840ff; --on-feature:#f4f4f4;
}
[data-palette="blueprint"] {
  --text:#1a1c20; --text-2:#4a4f58; --stamp:#5d636d;
  --well:#0e2a52; --on-well:#e8efff; --well-muted:#a9bfe6;
  --inverse:#0e2a52; --on-inverse:#e8efff; --inverse-surface:#13345f; --inverse-line:#3d5f8f;
  --accent:#2453d4; --on-accent:#ffffff; --feature:#0e2a52; --on-feature:#e8efff;
}
[data-palette="signal"] {
  --text:#1c1b1b; --inverse:#0b3d39; --inverse-surface:#0f4f4a; --inverse-line:#3f7a74;
  --accent:#ff5b29; --on-accent:#1c1b1b; --feature:#0b5c55; --on-feature:#f4f4f4;
}
[data-palette="paper"] {
  --canvas:#f3efe6; --surface:#e9e3d6; --line:#ddd5c4; --frame:#b5ab98;
  --text:#1f1b16; --text-2:#57504a; --stamp:#6b6258;
  --well:#1f1b16; --on-well:#f3efe6; --well-muted:#b5ab98;
  --inverse:#1f1b16; --on-inverse:#f3efe6; --inverse-surface:#2b261f; --inverse-line:#5a5248;
  --accent:#ffd23f; --on-accent:#1f1b16; --feature:#c2410c; --on-feature:#ffffff;
}
[data-palette="night"] {
  --canvas:#111110; --surface:#1c1b1a; --line:#2a2928; --frame:#3a3836;
  --text:#f4f4f4; --text-2:#b8b8b8; --stamp:#9a9794;
  --well:#000000; --on-well:#f4f4f4; --well-muted:#9a9794;
  --inverse:#f4f4f4; --on-inverse:#111110; --inverse-surface:#e6e6e6; --inverse-line:#b8b8b8;
  --accent:#a1ff62; --on-accent:#111110; --feature:#6840ff; --on-feature:#f4f4f4;
}
[data-palette="mono"] { --accent:#201d1d; --on-accent:#f4f4f4; --feature:#151313; --on-feature:#f4f4f4; }
[data-palette="forest"] {
  --canvas:#eef0ea; --surface:#e2e6dd; --line:#d6dbcf; --frame:#aab3a0; --text:#1a1f1a; --text-2:#4a5249; --stamp:#5b6459; --well:#142019; --on-well:#eef0ea; --well-muted:#a9b5a8; --inverse:#142019; --on-inverse:#eef0ea; --inverse-surface:#1f2e25; --inverse-line:#4a5c50; --accent:#ffb347; --on-accent:#1a1f1a; --feature:#1f5f3f; --on-feature:#eef0ea;
}
[data-palette="magenta"] {
  --canvas:#f4f4f4; --surface:#eaeaea; --line:#e1e1e1; --frame:#b8b8b8; --text:#1d1a1f; --text-2:#4f4a52; --stamp:#645f68; --well:#151316; --on-well:#f4f4f4; --well-muted:#b8b8b8; --inverse:#2b1a5c; --on-inverse:#f4f4f4; --inverse-surface:#3a2774; --inverse-line:#6b5aa8; --accent:#ff2e95; --on-accent:#1d1a1f; --feature:#2b1a5c; --on-feature:#f4f4f4;
}
[data-palette="cobalt"] {
  --canvas:#f4f4f4; --surface:#eaeaea; --line:#e1e1e1; --frame:#b8b8b8; --text:#16181d; --text-2:#4a4e57; --stamp:#5d626c; --well:#101320; --on-well:#f4f4f4; --well-muted:#aab0c2; --inverse:#101320; --on-inverse:#f4f4f4; --inverse-surface:#1a1f33; --inverse-line:#4a5170; --accent:#244cff; --on-accent:#ffffff; --feature:#d4ff3a; --on-feature:#16181d;
}
[data-palette="terracotta"] {
  --canvas:#f5f1ea; --surface:#ebe5da; --line:#e0d8ca; --frame:#bdb2a0; --text:#22201d; --text-2:#57524b; --stamp:#6a645b; --well:#22201d; --on-well:#f5f1ea; --well-muted:#bdb2a0; --inverse:#2f3a33; --on-inverse:#f5f1ea; --inverse-surface:#3b4840; --inverse-line:#6b7a70; --accent:#d97757; --on-accent:#1a1715; --feature:#2f3a33; --on-feature:#f5f1ea;
}
[data-palette="midnight"] {
  --canvas:#0b1424; --surface:#111d33; --line:#1c2a45; --frame:#2a3b5c; --text:#e8efff; --text-2:#a9bfe6; --stamp:#8ea4cc; --well:#050b16; --on-well:#e8efff; --well-muted:#8ea4cc; --inverse:#e8efff; --on-inverse:#0b1424; --inverse-surface:#d6e0f5; --inverse-line:#8ea4cc; --accent:#7fa8ff; --on-accent:#0b1424; --feature:#2453d4; --on-feature:#ffffff;
}
[data-palette="arcade"] {
  --canvas:#14111f; --surface:#1e1a2e; --line:#2b2541; --frame:#3d3560; --text:#f3f0ff; --text-2:#c2bbdf; --stamp:#a49cc9; --well:#0a0814; --on-well:#f3f0ff; --well-muted:#a49cc9; --inverse:#f3f0ff; --on-inverse:#14111f; --inverse-surface:#e2ddf5; --inverse-line:#a49cc9; --accent:#ffe14d; --on-accent:#14111f; --feature:#ff3d7f; --on-feature:#14111f;
}

:root {
  --font-display:"Archivo", "Inter Tight", system-ui, sans-serif;   /* + font-stretch: 62% */
  --font-serif:"Instrument Serif", Georgia, serif;
  --font-sans:"Inter", system-ui, sans-serif;
  --font-mono:"JetBrains Mono", ui-monospace, monospace;

  --text-display:clamp(64px, 9.2vw, 132px);   --text-display-serif:clamp(68px, 9.7vw, 140px);
  --text-contact:clamp(56px, 7.8vw, 112px);   --text-heading:clamp(48px, 5.6vw, 80px);
  --text-heading-serif:clamp(50px, 5.8vw, 84px); --text-heading-sm:clamp(40px, 4.4vw, 64px);
  --text-card-title:clamp(36px, 3.3vw, 48px);

  --radius-well:2px; --radius-tile:5px; --radius-pill:1600px;
  --section-gap:80px; --container:1200px;
  --dur-fast:150ms; --dur-base:200ms; --dur-reveal:600ms; --ease:cubic-bezier(.2,.7,.2,1);
}
@media (prefers-color-scheme: dark) { :root:not([data-palette]) { /* paste the night values here */ } }

.display { font: 500 var(--text-display)/0.85 var(--font-display); font-stretch: 62%; letter-spacing: -0.06em; }
.display em { font: italic 400 var(--text-display-serif)/0.8 var(--font-serif); letter-spacing: -0.03em; }
```

### 17.2 Tailwind v4
```css
@import "tailwindcss";
@theme inline {
  --color-canvas: var(--canvas); --color-surface: var(--surface); --color-line: var(--line); --color-frame: var(--frame);
  --color-text: var(--text); --color-text-2: var(--text-2); --color-stamp: var(--stamp);
  --color-well: var(--well); --color-on-well: var(--on-well); --color-well-muted: var(--well-muted);
  --color-inverse: var(--inverse); --color-on-inverse: var(--on-inverse);
  --color-accent: var(--accent); --color-on-accent: var(--on-accent);
  --color-feature: var(--feature); --color-on-feature: var(--on-feature);
  --font-display: var(--font-display); --font-serif: var(--font-serif); --font-sans: var(--font-sans); --font-mono: var(--font-mono);
  --radius-well: 2px; --radius-tile: 5px; --radius-pill: 1600px;
}
```

### 17.3 shadcn/ui mapping
```css
:root {
  --background: var(--canvas); --foreground: var(--text);
  --card: var(--surface); --card-foreground: var(--text);
  --popover: var(--surface); --popover-foreground: var(--text);
  --primary: var(--accent); --primary-foreground: var(--on-accent);
  --secondary: var(--inverse); --secondary-foreground: var(--on-inverse);
  --muted: var(--surface); --muted-foreground: var(--text-2);
  --accent: var(--surface); --accent-foreground: var(--text);   /* shadcn's 'accent' = hover fill */
  --border: var(--line); --input: var(--text); --ring: var(--text);
  --radius: 5px;
}
```
Then set `rounded-full` on `Button`, `Badge` and the nav, and keep `Card`, `Input` and `Dialog` at `rounded-[5px]`.

---

## 18. Studio Layer — Skeuomorphism

> Optional layer. Same Concrete Editorial type, grid and voice, but the **objects** on the page become physical things from a software and AI engineer's desk: keycaps, an AI console, floppy disks and laptop stickers. Rendered in the Style Lab canvas as **SK1 Concrete Studio** (light) and **SK2 Night Studio** (dark).

### 18.1 The one rule
**Objects are tactile. Type and layout stay flat.**
- Headlines, paragraphs, the 12-col grid, section rhythm and spacing are exactly §4–§5. Display type gets only a 1–2px emboss text-shadow, never a bevel, gradient fill or 3D extrusion.
- Skeuomorphism goes only on things a person would *touch or hold*: keys, switches, fields, devices, disks and stickers.
- Max **one hero device** per screen (the AI console). Everything else is small objects.
- Every object must be from the software/AI world. No wood, leather, brushed-steel panels, paper notebooks or hardware lab gear.

This layer **overrides §7 (flat elevation) and the §14 "no shadows/gradients" rule** only for the objects listed in §18.5. Everything else stays flat.

### 18.2 Material tokens (28)
Use these on top of the §3 tokens when the Studio layer is on.

| Group | Tokens | Role |
|---|---|---|
| Ground | `--canvas` `--text` `--text-2` | Page, ink, secondary ink |
| Light | `--emboss` `--shadow` | Top highlight (inset 1px line) · cast shadow colour |
| Keycap | `--key-top` `--key-bottom` `--key-edge` | Cap gradient (top → bottom) · the visible "skirt" under the cap |
| Plate | `--plate-top` `--plate-bottom` | Recessed tray that keys sit in |
| Device | `--body-top` `--body-bottom` | Console / device shell |
| Field | `--field` | Inset input surface |
| Accent key | `--accent` `--accent-top` `--accent-edge` `--on-accent` | Lime primary key + its skirt |
| Feature | `--feature` `--feature-top` `--on-feature` | Featured disk / sticker |
| Disk | `--disk` `--disk-top` | Floppy plastic |
| Screen | `--screen` `--screen-glow` `--screen-text` | CRT body, centre glow, phosphor text |
| Lid | `--lid` `--lid-top` `--lid-text` | Laptop lid holding the stickers |

### 18.3 Palettes

| Token | SK1 Concrete Studio (light) | SK2 Night Studio (dark) |
|---|---|---|
| canvas | `#ececea` | `#171716` |
| text / text-2 | `#201d1d` / `#4f4c4c` | `#f2f2f0` / `#b8b8b4` |
| emboss | `rgba(255,255,255,.85)` | `rgba(255,255,255,.08)` |
| shadow | `rgba(30,25,25,.38)` | `rgba(0,0,0,.75)` |
| key top / bottom / edge | `#ffffff` / `#e2e2e0` / `#b4b4b0` | `#3c3c3a` / `#262625` / `#0d0d0c` |
| plate top / bottom | `#dcdcd9` / `#e6e6e3` | `#0f0f0e` / `#1c1c1b` |
| body top / bottom | `#f7f7f5` / `#dadad6` | `#2e2e2c` / `#1d1d1c` |
| field | `#f1f1ef` | `#121211` |
| accent / top / edge | `#93f25a` / `#c4ff94` / `#5fb42e` | `#a1ff62` / `#c8ff9c` / `#4f9a22` |
| on-accent | `#1a1a1a` | `#121211` |
| feature / top / on-feature | `#5a35f0` / `#8a6bff` / `#f4f4f4` | `#6840ff` / `#9277ff` / `#f4f4f4` |
| disk / disk-top | `#2a2828` / `#4a4747` | `#0f0e0e` / `#2e2c2c` |
| screen / glow / text | `#08130b` / `#16301d` / `#a1ff62` | `#030805` / `#10301a` / `#a1ff62` |
| lid / lid-top / lid-text | `#c9c9c6` / `#e2e2df` / `#3d3a3a` | `#2a2a28` / `#3a3a37` / `#b8b8b4` |

**Contrast (WCAG, computed):**

| Pair | SK1 | SK2 |
|---|---|---|
| text on canvas | 14.1 | 16.0 |
| text-2 on canvas | 7.2 | 9.0 |
| text on keycap | 12.9 | 13.5 |
| on-accent on accent | 12.5 | 15.2 |
| on-feature on feature | 6.0 | 5.1 |
| screen-text on screen | 15.3 | 16.3 |
| lid-text on lid | 6.8 | 7.2 |
| text on field | 14.8 | 16.7 |

All pairs pass AA; all except on-feature pass AAA.

Pair with a §15 palette by swapping `--accent*` and `--feature*` and keeping the neutrals. To derive the extra steps: `*-top` = base mixed ~40% toward white; `*-edge` = base mixed ~35% toward black.

### 18.4 Light model
One light source, **top-centre, slightly in front**. Every recipe obeys it:
1. **Top highlight:** `inset 0 1px 0 var(--emboss)`, a 1px bright line on the top edge.
2. **Bottom lip:** `inset 0 -3px 0 rgba(0,0,0,.10)`, the cap's rounded underside.
3. **Skirt:** `0 4–6px 0 var(--key-edge)`, a hard, unblurred offset. This is what makes it read as a key and not a button.
4. **Cast shadow:** `0 8–14px 12–20px -4–6px var(--shadow)`, soft, with negative spread so it stays under the object.
5. **Gradient fill:** always `180deg`, lighter on top.

Recessed things (plates, fields, toggles) invert it: `inset 0 2–3px 4–6px rgba(0,0,0,.22–.35)` plus `inset 0 -1px 0 var(--emboss)` on the bottom edge.

Canvas grain (optional, light): two offset 1px radial-dot layers (5px and 7px tiles) at 5–6% opacity plus a soft top-left radial glow. Never a photo texture.

### 18.5 Recipes

```css
/* Shared */
.sk-key {
  border-radius: 10px;                 /* keys 10–16px: the one place mid radii are allowed */
  background: linear-gradient(180deg, var(--key-top), var(--key-bottom));
  color: var(--text);
  font: 700 13px/1 'Inter', sans-serif; letter-spacing: .04em;
  box-shadow:
    inset 0 1px 0 var(--emboss),
    inset 0 -3px 0 rgba(0,0,0,.10),
    0 4px 0 var(--key-edge),
    0 8px 12px -4px var(--shadow);
  transition: transform 90ms ease-out, box-shadow 90ms ease-out;
}
.sk-key:hover  { transform: translateY(-1px); }
.sk-key:active,
.sk-key[aria-current="page"],
.sk-key[aria-pressed="true"] {          /* pressed = sinks by the skirt height */
  transform: translateY(3px);
  box-shadow:
    inset 0 1px 0 var(--emboss),
    inset 0 -2px 0 rgba(0,0,0,.15),
    0 1px 0 var(--key-edge),
    0 2px 3px rgba(0,0,0,.25);
}
.sk-key--accent {
  color: var(--on-accent);
  background: linear-gradient(180deg, var(--accent-top), var(--accent));
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.55),
    inset 0 -3px 0 rgba(0,0,0,.12),
    0 5px 0 var(--accent-edge),
    0 12px 18px -6px var(--shadow);
}
.sk-key:focus-visible { outline: 2px solid var(--text); outline-offset: 4px; }

/* Plate: the tray keys sit in */
.sk-plate {
  padding: 10px; border-radius: 16px;
  background: linear-gradient(180deg, var(--plate-top), var(--plate-bottom));
  box-shadow: inset 0 2px 4px rgba(0,0,0,.25), inset 0 -1px 0 var(--emboss);
}

/* Inset field */
.sk-field {
  height: 54px; padding: 0 18px; border: 0; border-radius: 12px;
  background: var(--field); color: var(--text); font: 400 17px 'Inter', sans-serif;
  box-shadow: inset 0 3px 6px rgba(0,0,0,.25), inset 0 -1px 0 var(--emboss);
}

/* Device shell */
.sk-device {
  border-radius: 34px; padding: 26px;
  background: linear-gradient(160deg, var(--body-top), var(--body-bottom));
  box-shadow:
    inset 0 2px 0 var(--emboss),
    inset 0 -6px 12px rgba(0,0,0,.12),
    0 2px 2px rgba(0,0,0,.12),
    0 30px 50px -20px var(--shadow);
}

/* CRT screen */
.sk-screen {
  position: relative; overflow: hidden; border-radius: 10px; padding: 18px;
  background: radial-gradient(ellipse at 50% 30%, var(--screen-glow), var(--screen) 70%);
  color: var(--screen-text); font: 400 16px/1.6 'JetBrains Mono', monospace;
  text-shadow: 0 0 6px var(--screen-text);
}
.sk-screen::after {   /* scanlines + glass glare */
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background:
    repeating-linear-gradient(0deg, rgba(255,255,255,.04) 0 1px, transparent 1px 3px),
    linear-gradient(160deg, rgba(255,255,255,.12), transparent 40%);
}

/* Sticker */
.sk-sticker {
  border: 3px solid #fff;               /* die-cut white border */
  box-shadow: 0 3px 6px rgba(0,0,0,.3);
  transform: rotate(var(--tilt, -3deg));
}
```

**Floppy disk card.** `clip-path` clips `filter: drop-shadow` on the same element, so split it into two layers:
```html
<a class="sk-disk" href="/work/project" style="--tilt:-1deg">
  <span class="sk-disk__body" aria-hidden="true"></span>     <!-- clipped plastic -->
  <span class="sk-disk__shutter" aria-hidden="true"></span>  <!-- metal slider -->
  <span class="sk-disk__label">…title, stamp, 2-line text…</span>
</a>
```
```css
.sk-disk { position: relative; display: block; aspect-ratio: 1 / 1.04;
  transform: rotate(var(--tilt)); filter: drop-shadow(0 18px 18px var(--shadow)); }
.sk-disk__body { position: absolute; inset: 0;
  background: linear-gradient(160deg, var(--disk-top), var(--disk) 60%);
  clip-path: polygon(0 0, 94% 0, 100% 6%, 100% 100%, 0 100%);   /* the corner notch */
  box-shadow: inset 0 2px 0 rgba(255,255,255,.25), inset 0 -4px 10px rgba(0,0,0,.25); }
.sk-disk--feature .sk-disk__body { background: linear-gradient(160deg, var(--feature-top), var(--feature) 60%); }
.sk-disk__shutter { position: absolute; left: 22%; right: 26%; top: 0; height: 30%;
  border-radius: 0 0 4px 4px;
  background: linear-gradient(90deg, #8d8d8d, #e9e9e9 30%, #bdbdbd 55%, #f2f2f2 75%, #9a9a9a);
  box-shadow: inset 0 -2px 3px rgba(0,0,0,.25); }
.sk-disk__label { position: absolute; left: 8%; right: 8%; bottom: 7%; height: 50%;
  padding: 16px; border-radius: 4px; background: #fbfaf6; color: #201d1d;
  box-shadow: 0 1px 2px rgba(0,0,0,.25); }
.sk-disk:hover { transform: rotate(0) translateY(-6px); }
```

### 18.6 Components

| Component | Build | States / notes |
|---|---|---|
| **Keycap nav** | `.sk-plate` holding 4–5 `.sk-key` links, min 96×48px, labels uppercase | Current page uses `aria-current="page"` and renders pressed in accent. |
| **Open-to-work switch** | 64×34 recessed pill track (accent gradient when on, plate when off) + 28px round knob `radial-gradient(circle at 35% 30%, #fff, #dcdcdc 60%, #b5b5b5)` | `role="switch"` + `aria-checked`; the knob slides 30px in 160ms. |
| **Primary / secondary key** | 56px high, 14px radius, 28px x-padding; `.sk-key--accent` / `.sk-key` | One accent key per view. |
| **AI console (hero device)** | `.sk-device` rotated −1.5°; inside: a 10px bezel `linear-gradient(#1b1b1b,#0a0a0a)` around `.sk-screen` (230px), then a row of 2 knobs + one 110×74 accent RUN ▶ key | Screen shows a short prompt/answer exchange with a blinking ▍ caret. Knobs are labelled with real model params (TEMP, TOP-P). |
| **Knob** | 74px circle, `radial-gradient(circle at 40% 30%, key-top, key-bottom 70%)`, 4px skirt, 4×20px indicator rotated to the value | Decorative unless wired to something; if interactive, `role="slider"`. |
| **Floppy disk card** | §18.5. 3-column row, tilts −3° / −1° / +2°, staggered 0 / 6 / 20px | Featured project = feature-coloured disk with ruled label lines. Hover straightens and lifts the disk. |
| **Shortcut chord (process)** | 104px square keys with a mono step number top-left and a word bottom-left, joined by "+" in `--text-2` | The AI key is accent and pressed (`translateY(4px)`). |
| **Sticker lid (toolbox)** | `.sk-lid` (28px radius, lid gradient, 26px cast shadow) holding 6–9 `.sk-sticker`s: pill, circle, rect and one serif-italic pill | Rotations from −8° to +5°; never two adjacent stickers at the same angle. Tools only, no logos you don't have rights to. |
| **Contact** | Mix B headline + `.sk-field` (`<label for>`) + 62px full-width accent key "Say hi ⏎" | Enter submits. |
| **Section heads** | Normal §4 display type + `text-shadow: 0 2px 0 var(--emboss)` | Never bevel body text. |

### 18.7 Motion
- **Press:** 90ms ease-out sink equal to the skirt height (3–4px); release 140ms with a 1px overshoot (`cubic-bezier(.3,1.6,.6,1)`).
- **Disk hover:** 220ms rotate to 0° and lift 6px; the cast shadow grows.
- **Console:** typewriter text at 28ms/char, a caret blinking at 1s steps. Runs once, not looped.
- **Switch knob:** 160ms slide.
- `prefers-reduced-motion: reduce` → no typing, no tilt changes, and presses swap colour only.

### 18.8 Responsive
- **≥1024:** as designed.
- **640–1023:** the console drops below the headline at full width with no rotation; disks go 2-up.
- **<640:** keycap nav becomes a single plate that scrolls horizontally (or collapses to one MENU key); disks stack 1-up with tilt ≤1°; the shortcut chord wraps 2×2; the lid shows max 6 stickers; keys stay ≥44px tall.

### 18.9 Accessibility
- Decorative layers (disk body, shutter, scanlines, knob pointers, grain) are `aria-hidden="true"` or pseudo-elements.
- Every key is a real `<a>` or `<button>`. "Pressed" is communicated with `aria-current` or `aria-pressed`, not only visually.
- The focus ring is a 2px `--text` outline at a 4px offset, *outside* the skirt, so it never blends into the shadows.
- Glow text on the CRT is never the only copy of important info; the console content is also present as plain text for screen readers.
- Tilted text ≤5° (stickers ≤8° are short labels only).
- On `forced-colors: active`, drop gradients and shadows and fall back to 1px `CanvasText` borders.

### 18.10 Do's and Don'ts (Studio)
**Do**
- Keep one light direction everywhere.
- Use hard, unblurred skirts for keys and soft shadows only for cast shadows.
- Keep the Mix B headline formula (condensed + one serif word).
- Let the AI console be the only big object above the fold.

**Don't**
- Don't bevel or extrude headline text, and don't make text gradients.
- Don't use realistic textures (wood, leather, brushed metal photos).
- Don't skeuo-ify cards, sections or the nav bar background; only the keys inside it.
- Don't stack more than 4 shadow layers on one element.
- Don't mix the Studio and Pixel layers on one page.

### 18.11 Studio prompt (for AI coding tools)
> Apply the Studio layer from DESIGN.md §18 to Concrete Editorial. Keep typography, grid and copy flat per §4–§5. Only interactive and object elements are skeuomorphic: keycap nav in a recessed plate (current page pressed, accent), accent keycap primary button, an AI console hero device (rotated −1.5°, CRT screen with scanlines and glow text, TEMP/TOP-P knobs, RUN key), project cards as 3.5" floppy disks (clip-path body in an inner aria-hidden span, metal shutter, paper label; featured = feature colour), process as a keyboard chord with the AI key pressed, tools as die-cut stickers on a laptop lid, and an inset email field with a big "Say hi ⏎" accent key. Use the §18.5 recipes and §18.3 tokens. Top-centre light, hard skirts, soft cast shadows, max 4 shadow layers.

---

## 19. Pixel Layer — 8-bit

> Optional layer for a playful page (a /play route, a games section or an Easter egg). Rendered as PX1–PX3 in the Style Lab canvas. Don't run it site-wide alongside the Studio layer.

| Variant | Use | Palette |
|---|---|---|
| **PX1 Accents** | Mix B page with pixel details only: pixel-border tags, a "LEARNING / [n]%" XP bar, VT323 stamps | V2 Blueprint: canvas `#f4f4f4`, text `#1a1c20`, accent `#2453d4`, feature/well `#0e2a52`, on-well `#e8efff` |
| **PX2 Game Boy** | Full 4-shade page | ink `#0f380f` · dark `#306230` · light `#8bac0f` · lightest `#9bbc0f` |
| **PX3 Arcade** | Full dark page | bg `#0b0a14` · text `#f3f0ff` · dim `#b4add6` · line `#4a4470` · yellow `#ffe14d` · pink `#ff3d7f` · cyan `#3de0ff` |

**Type:** VT323 (has Vietnamese) for stamps and body labels; Silkscreen or Press Start 2P (Latin only) for display. For Vietnamese headlines, use VT323 at display size.

**Pixel border (no radius, no blur):**
```css
.px-border { box-shadow: 0 -4px 0 0 var(--c), 0 4px 0 0 var(--c), -4px 0 0 0 var(--c), 4px 0 0 0 var(--c); }
.px-press:active { transform: translate(4px, 4px); box-shadow: none; }
img.px { image-rendering: pixelated; }
```
**Rules:** move in 4px steps; use `steps()` easing only; 0 radius; text on a coloured fill ≥4.5:1 (on Game Boy, featured cards use `ink` as the background with a `dark` border).

---

## 20. Credits
Derived from the Refero style references for **Osmo** (foundation: concrete canvas, compressed display, accent pill, featured surface, sharp/pill radius split, mono stamps) and **Subframe** (Instrument Serif accent word, hairline product frame, grayscale tech strip). Fonts are free Google Fonts substitutes. Palettes V2–V12, the Studio layer (SK1/SK2) and Pixel layer (PX1–PX3) are original. Game Boy shades follow the well-known DMG palette.

**Changelog**
- **1.2** — Added §18 Studio layer (skeuomorphism: light model, 28 material tokens, 2 palettes with contrast, CSS recipes, 10 components, motion, responsive, a11y, prompt) and §19 Pixel layer (8-bit). §7 and §14 note the Studio exception.
- **1.1** — 12 palettes, AA-checked stamp colour.
- **1.0** — Mix B Concrete Editorial base.
