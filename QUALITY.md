# Quality rules

How this site avoids looking AI-generated or sloppy, and how that is checked. These rules override anything older in `DESIGN-Update.md` and `Design.md`.

## Run the check

```
pnpm check          # type-check, build, serve, audit every page at the widths below
pnpm check:dev      # audit the running dev server instead (faster, no build)
```

The audit runs at 1440px, 1280px, 768px, 390px and 360px in light mode, plus 1440px in dark mode. The phone runs emulate a mobile viewport and touch input.

It fails (exit code 1) on any rule marked **fail** below. Screenshots of every page for each run and `report.md` land in `.quality/` (gitignored). **Look at the screenshots before you call a change done.** The check finds known patterns; it cannot tell you whether a page is good.

## Why these rules

Visitors, and especially recruiters, now recognise the defaults that AI design and writing tools produce, and a site full of them reads as low effort. The rules come from designers' published lists of those defaults, and from writing research that measured which phrases appear far more often in AI text. A human-made site can trip them too: they are defaults, not proof. Sources are at the end.

## Design

| Rule | Check | Why |
|---|---|---|
| No Inter, Instrument Serif, Space Grotesk, Geist, Poppins, DM Sans, Plus Jakarta Sans, Manrope or Outfit | fail | The faces AI tools pick by default. This site uses Archivo (condensed for headings, normal width for text) and JetBrains Mono for dates and IDs only. |
| No serif italic "accent word" in headlines | (by design) | A named LLM tell. Headlines are one face; a second clause goes on its own line in the muted ink (`Headline muted=`). |
| No purple or violet | fail | "VibeCode purple" is the most recognised AI-UI colour. The feature colour is vermilion. |
| No gradient text | fail | |
| No glassmorphism or coloured glows | warn | |
| No coloured left or top border on cards | warn | |
| At most 3 all-caps labels per page | fail | All-caps section labels are a template tell. Labels are sentence case (`.stamp`). |
| No badge or label directly above the H1 | warn | |
| No numbered 1-2-3 step rows, no stat banners | warn | Template patterns. Put numbers in sentences with context. |
| No fake product UIs | (by design) | The old typing "AI console" was removed. Studio objects must say something true about the person: ID card, project disks, toolbox. |
| No skill ratings | (by design) | Recruiters distrust self-rated bars. Skills are plain lists in two honest levels. |

## Writing

| Rule | Check |
|---|---|
| No em dashes (—) | fail |
| No "not just X", "it's not about", and none of: delve, leverage, seamless, cutting-edge, passionate, elevate, empower, unlock, harness, robust, synergy, game-changer, world-class, innovative, "in today's", tapestry, meticulous, supercharge, next-level, revolutionise, dive into, crafted, hyper, power tool, thrilled, testament | fail |
| No decorative glyphs or emoji (→ ↗ ⏎ ⚠ ✨ 🚀 …) | fail |
| No lists of three adjectives or three-part slogans | review by eye |
| Numbers are real and come with context ("2nd of 80 teams", not "2nd place") | review by eye |
| Small numbers starting a sentence are words ("Nine years") | review by eye |

## Accessibility and build

| Rule | Check |
|---|---|
| Text contrast meets WCAG AA (4.5:1, or 3:1 for large text) | fail |
| Exactly one `<h1>`; no skipped heading levels | fail / warn |
| Every link, button and field has an accessible name; images have `alt` | fail |
| No duplicate ids; `<html lang>` set | fail |
| Touch targets at least 24×24 px (WCAG 2.2), except links inside sentences | warn |
| No sideways scrolling and nothing sticking out of the window at any audited width | fail |
| Internal links point at real pages and anchors | fail |
| No console errors | fail |
| Placeholder `href="#"` links | warn until real URLs are in `src/data.ts` |

## Sources

- Adrian Krebs, [Scoring Show HN submissions for AI design patterns](https://adriankrebs.ch/blog/design-slop/): the font, colour and layout patterns, and the idea of checking them as deterministic DOM/CSS rules.
- 925 Studios, [AI slop fonts and gradients](https://www.925studios.co/blog/ai-slop-design-tells) and [AI slop web design guide](https://www.925studios.co/blog/ai-slop-web-design-guide).
- Pangram, [9 signs of AI writing, backed by data](https://www.pangram.com/signs-of-ai-writing): phrase, em dash, triad, "not just X but Y" and glyph frequencies.
- Utsubo, [The "Built with AI" tell: 12 signals that drop trust](https://www.utsubo.com/blog/built-with-ai-trust-signals-2026).
- freeCodeCamp, [I reviewed fifty portfolios](https://www.freecodecamp.org/news/i-reviewed-fifty-portfolios-on-reddit-and-this-is-what-i-learned-e5d2b43150bc/) and DEV, [Do not put skill bars on your resume](https://dev.to/tim012432/do-not-put-skill-bars-on-your-resume-lh6): against skill ratings.
- Scrimba, [How to build a web developer portfolio that gets you hired](https://scrimba.com/articles/how-to-build-a-web-developer-portfolio-that-gets-you-hired): projects with problem, architecture and result, in one consistent format.
