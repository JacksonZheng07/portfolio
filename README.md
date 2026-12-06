# portfolio

Jackson Zheng's portfolio: software engineer building backends that hold under load. Live at
[jacksonzheng.vercel.app](https://jacksonzheng.vercel.app).

Orange, black, grey and white, with a ship-and-voyage theme: the projects wheel, the voyage route on the
experience page and the sea under the hero.

## Stack

- Next.js 15 App Router, static export (`output: "export"`)
- Tailwind CSS 4, tokens in `app/globals.css`
- Motion lives in `components/Effects.tsx`, wired to `data-*` attributes and off under `prefers-reduced-motion`

## Content

- `lib/projects.ts`: the projects shown on the home page and the wheel
- `content/timeline.json`: work, projects and awards on the voyage page
- `public/shots/`: real screenshots of each project
- `public/shots/helm.webp`: the hero photo, the helm of the USCG barque Eagle by PO2 Walter Shinn, U.S. Coast Guard
  (public domain, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Coast_Guard_Cutter_Eagle_130703-G-RT555-644.jpg))

## Commands

```bash
npm install
npm run dev        # local dev
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm run build      # static export to out/
```
