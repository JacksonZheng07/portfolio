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
- `public/shots/sail.webp`: the landing photo, a lookout aboard the barque Eagle at sunset in the North Atlantic by PO2 LaNola Stone, U.S. Coast Guard
- `public/about/esplanade.webp`: "Boston Esplanade" by Nina La, CC BY 3.0 ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Boston_Esplanade_(244401673).jpeg))
- `public/about/comm-ave.webp`: "Commonwealth Avenue Mall, Boston MA" by John Phelan, CC BY 4.0 ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Commonwealth_Avenue_Mall,_Boston_MA.jpg))
- `public/about/window.webp`: "Sunset view from an airplane window above the clouds" by Salwa Farwaneh Dameh, CC0 ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sunset_view_from_an_airplane_window_above_the_clouds.jpg))
- `public/about/mercator.webp`: Gerardus Mercator's 1569 world map, public domain ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mercator_1569_world_map_composite.jpg))
  (public domain, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Standing_watch_aboard_Cutter_Eagle_140402-G-EQ432-006.jpg))

## Adding photos

The home page's "Photos of the world" strip lists `content/photos.json`. Put each photo (yours, ideally a ~1200px-wide
`.webp`) in `public/photos/` and add an entry:

```json
[{ "src": "/photos/lisbon.webp", "place": "Lisbon, Portugal", "year": "2025", "alt": "Yellow tram climbing a hill at dusk" }]
```

Until the list has an entry, the strip shows empty frames in `npm run dev` and is left out of the built site.

## Commands

```bash
npm install
npm run dev        # local dev
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm run build      # static export to out/
```
