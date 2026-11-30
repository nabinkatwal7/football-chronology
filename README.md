# Football Chronicles

Interactive, Three.js-heavy chronologies of real football clubs. Currently **Real Madrid** and **FC Barcelona**.
Next.js 14 (App Router), Tailwind, React Three Fiber + drei + postprocessing, Framer Motion, Zustand.

## Run

```bash
npm install
npm run dev                   # http://localhost:4000
npm run build && npm start    # production, also on port 4000
```

Optional: `SPORTSDB_KEY=...` in `.env.local` to use your own TheSportsDB key (defaults to their public test key `123`).

## Architecture

```
data/clubs/<slug>.ts     one file per club: theme, honours, ~30 curated events, TheSportsDB id
data/clubs/index.ts      registry — routes, theming, static params, landing page all derive from it
lib/remote.ts            TheSportsDB client (badge, fanart, kit, bio); cached 24h, null-safe
app/api/asset/route.ts   allow-listed image proxy (the CDN has no CORS headers; WebGL textures need them)
app/page.tsx             3D club selector            -> components/three/LandingScene
app/[club]/page.tsx      hero + stats + about + timeline
app/[club]/decades       decade grid
app/[club]/layout.tsx    injects the club's CSS colour variables, footer, 404 for unknown clubs
components/three/        Football, Trophy, Crest3D, Stadium, Particles, shared (env + bloom) and the scenes
```

### Three.js scenes

| Scene | What it does |
| --- | --- |
| `LandingScene` | One spinning 3D crest per club (real badge as a layered slab), orbiting ball, confetti, bloom. Hover/click shared with the HTML cards. |
| `ClubHeroScene` | Procedural stadium: ~7,000 instanced seats on a superellipse, striped pitch texture, roof, floodlights with additive beams. Camera orbits, parallaxes with the pointer and reacts to scroll. |
| `TimelineBackdrop` | Fixed "time tunnel": each event is a 3D object (shape per category) on a helix. The event in view pulls the camera forward, with damped motion so filters and jumps glide. |
| `AmbientScene` | Stars, confetti, floating trophy and ball behind the decades page. |

Everything is procedural except the badge/fanart/kit images. Render loops pause off-screen, `dpr` is capped at 1.5, and reduced-motion users get static scenes.

## Data sources

- **Live (free API, TheSportsDB):** badge, fanart, kit image, club bio, website. If the API is down, the UI falls back to a painted crest and local copy.
- **Curated (hand-written):** timeline events and headline honours (counted at the end of 2024–25). TheSportsDB's honours/event endpoints are premium, so these stay in `data/clubs/*.ts`. Verify and update them each season.

## Adding a club

1. Copy `data/clubs/barcelona.ts` to `data/clubs/<slug>.ts`.
2. Set `slug`, `sportsDbId` (find it via `https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=<name>`), colours, honours and events.
3. Add it to the array in `data/clubs/index.ts`. Routes, theme, landing crest and nav appear automatically.

## Notes

- Badges and images are the clubs' trademarks, loaded from TheSportsDB for an independent fan project. Check their licensing before using this commercially.
- Next steps: swap curated events for a CMS (Sanity/Contentful: model `TimelineEvent`, fetch in the server page), and add match data from football-data.org (free key, 10 req/min) through a route handler with caching.
