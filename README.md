# Tuong Huynh's portfolio

[![The film that introduces me](https://raw.githubusercontent.com/khanhtuongnakitomo/khanhtuongnakitomo/main/assets/film.webp)](https://tuonghuynh.tuongnakitomo.workers.dev/intro.mp4)

**[Visit the site](https://tuonghuynh.tuongnakitomo.workers.dev/)** · [Play the film with sound](https://tuonghuynh.tuongnakitomo.workers.dev/intro.mp4) (1:10)

My personal site, in English and Vietnamese. It has a case file for each main project, with demos, photos and results, plus my journey as a student and developer.

## Run it

You need Node.js 22, pnpm and Git LFS, which stores the images, fonts and sounds.

```sh
git lfs install
git clone https://github.com/khanhtuongnakitomo/Porfolio-Website.git
cd Porfolio-Website
pnpm install
pnpm dev
```

`pnpm check` checks types, builds the site and audits each page for layout, contrast and phone widths.

## How it's built

React 19, Vite, TypeScript and Tailwind CSS 4, deployed to Cloudflare Workers. Every push to `main` goes live.

- `src/data.ts` holds the English content, and `src/data.vi.ts` the Vietnamese.
- `src/pages` has one file per page.
- [Design.md](Design.md) covers the visual rules, [COMPONENT.md](COMPONENT.md) the interactive parts and their credits, and [QUALITY.md](QUALITY.md) the checks.
