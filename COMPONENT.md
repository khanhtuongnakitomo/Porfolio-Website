# Components

What the site is built from, and where each piece lives. Rules for using them are in `QUALITY.md`.

## Pages (`src/pages/`)

| Route | File | Sections |
|---|---|---|
| `#/` | `About.tsx` | The landing page: introduction with ID card, a bit more about me, projects I’m proud of (floppy disks), skills with the toolbox |
| `#/projects` | `Projects.tsx` | Filter (All, Personal, Competitions), case studies with prize badges, smaller builds |
| `#/journey` | `Journey.tsx` | One timeline of work, study, certificates, milestones and company awards, with a filter |
| `#/life` | `Life.tsx` | Life beyond code: alternating photo and text rows |

Old routes redirect: `#/about` and `#/skills` to About, `#/work` and `#/achievements` to Projects, `#/experience` and `#/credentials` to Journey (`src/router.tsx`). Every page ends with the contact block, and the "Contact me" button scrolls to it on the current page.

A project with a `prize` counts as a competition entry; `personal: true` marks your own projects.

All content is in `src/data.ts`. Pages hold no copy of their own beyond headings.

## Shared parts (`src/components/ui.tsx`)

| Component | Use |
|---|---|
| `Headline` | Page and section headings. Condensed Archivo; optional `muted` second line. No accent typeface. |
| `SectionHead` | Heading with an optional label and an aside link. |
| `Label` | Small sentence-case label (`.stamp`). |
| `Architecture` | A project's system diagram: my blocks outlined, storage and I/O dashed, the model block in the accent. |
| `ContactBlock` | Email form that opens the visitor's mail app (no backend). |
| `FilterKeys` | Keycap filter with counts; the selected key looks pressed. |
| `PrizeLine` | A prize: the result as an accent tag, then the event and year. |

## Studio objects (`src/components/Studio.tsx`, styles in `src/studio.css`)

Tactile objects with one light source, top-centre. Only objects get depth; text and layout stay flat.

| Object | Class | Notes |
|---|---|---|
| ID card on a lanyard | `.sk-id` | The hero object: photo (`PROFILE.photo`), name, role, base, languages, open-to-work switch. |
| Open-to-work switch | `.sk-switch` | A status display, not a control. |
| Floppy disk | `.sk-disk` | One per selected project; the featured one is vermilion with a striped label. |
| Toolbox lid with stickers | `.sk-lid`, `.sk-sticker` | Logos only, from `simple-icons` (CC0). AWS has no free logo, so it is a wordmark. |
| Keys | `.pill`, `.nav-keys a` | Buttons and nav. The current page and primary actions use the accent. |
| Light-bulb key | `.tk` (`ThemeKnob.tsx`) | Light / dark switch in the nav, with a click sound (`src/assets/sounds/knob-press.mp3`). Look adapted from "Bluetooth key" by theutkarshmail on 21st.dev. Theme logic in `src/theme.ts`: follows the OS until pressed, then remembers the choice. |

## Effects (`src/fx/`)

All of them switch off under `prefers-reduced-motion` (sounds stay on). Test them from the **FX** menu, bottom left on the dev server.

| Effect | File | What it does |
|---|---|---|
| hello | `Hello.tsx` | First visit only: "hello" written in one cursive line, stroke by stroke, with the shadcn.io Hello Effect technique (pathLength 1 dashes, per-stroke timing, `SPEED` = 1, the original pace, 3.5s), held for 0.5s; then the screen is pulled up like a curtain (0.75s) while the word drifts up and fades, and the page plays its entrance in view (the page holds its content reveal and headline reveal until then). "hello" is the original component's two strokes, untouched; ", world!" is assembled from its own pen shapes so the hand matches. Click or any key skips it. `?hello` in the URL forces it. |
| Click sounds | `sound.ts` | Every press on a button or link plays one of eight key presses (`material/key-1..8.mp3`) at random, at volume 0.6, never the same twice in a row, with a small random pitch and volume change. |
| Click sparks | `sparks.ts` | Every click (buttons and links included, text fields excluded) throws a randomised burst of dashes and dots in the text colour. Idea from React Bits Click Spark. |
| Content entrance | `reveal.ts` | Every visit: as each block (heading, paragraph, list item, image) scrolls into view, text rises 0.9em out of a fixed line under it and images wipe in from the top, 0.75s, staggered 60ms in reading order (max 0.48s). Plays once per block per page open; content already on screen is covered by the page crossfade. Replays when the page reopens (navigation, greeting done, FX menu "Reset content animation"). |
| Page transition | `PageTransition.tsx` | Between pages: an inverse panel rises over the old page (0.42s) showing "02 / 04" and the page name, holds while the new page swaps in (0.38s), then lifts off the top (0.6s). Not on first load, during the greeting, or with reduced motion. |
| Intro headline | `reactbits/SplitFlapText.tsx` | About only: "Hi, I'm Alex." flips in like a departure board (React Bits SplitFlapText, minimal style) in the headline's own condensed type. Site addition `fit` sizes each tile to its letter; the hinge gap closes once a letter lands. |
| Bottom blur | `reactbits/GradualBlur.tsx` | Every page: a 5rem blur and canvas-tinted fade along the bottom of the window, hidden once you reach the end of the page (React Bits GradualBlur). |
| Bracket cursor | `reactbits/TargetCursor.tsx` | Mouse only: a spinning bracket reticle that snaps around links and buttons (React Bits TargetCursor, difference blend). The system cursor is hidden except the text caret in fields. |
| Smooth scrolling | `smooth.ts` | Inertial scrolling with Lenis; in-page jumps (Contact me) glide too. |

## Tokens (`src/index.css`, `src/studio.css`)

Components use the semantic tokens (`--canvas`, `--surface`, `--text`, `--text-2`, `--stamp`, `--accent`, `--feature` and the rest), never raw hex, except inside Studio objects whose material colour is fixed (paper labels, metal clips).

## Tooling

| Script | What it does |
|---|---|
| `pnpm check` | The quality gate (see `QUALITY.md`). |
| Review mode (`src/dev/review.tsx`, `scripts/review-plugin.ts`) | Dev server only. "Review" button bottom right: click any element, mark Like / Dislike / Change with a reason. Saved to `design/review-comments.json` with the element's selector and React component path; replies and "done" written there show on the page. |
| `node design/figcraft-map.mjs` | Rebuilds `design/portfolio-map.figcraft` from the running site. |
| `node design/fc-live.mjs <calls.json>` | Sends commands to the open FigCraft app (comments, reload, save). |
