# Football Chronicles

Interactive, Three.js-heavy chronologies of real football clubs. Currently **all 20 LaLiga clubs** (2025–26): Real Madrid and Barcelona have long, detailed timelines; the other 18 have curated key milestones.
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
lib/tree.ts              procedural tree geometry (trunk, roots, golden-angle branches, tapered tubes)
lib/remote.ts            TheSportsDB client (badge, fanart, kit, bio); cached 24h, null-safe
app/api/asset/route.ts   allow-listed image proxy (the CDN has no CORS headers; WebGL textures need them)
app/page.tsx             3D club selector            -> components/three/LandingScene
app/[club]/page.tsx      hero + stats + about + Tree of Time
app/[club]/decades       decade grid
app/[club]/layout.tsx    injects the club's CSS colour variables, footer, 404 for unknown clubs
components/three/        3D parts and scenes (see below)
```

### Three.js scenes

| Scene | What it does |
| --- | --- |
| `TimeTree` (timeline) | **The Tree of Time.** A luminous tree at night over a mirror pool. Time is height: founding at the roots, today in the crown. Each milestone is a branch that sprouts at its year (golden-angle spiral) and bears a glowing fruit: gold cups for titles, real footballs for players, gems/lanterns for the rest. Growth is a shader (a grow front discards fragments, so the tree really grows up the trunk), sap veins flow up the bark, ~2,000 leaves are one instanced mesh that glows with bloom, plus fireflies and drifting petals. Orbit, click a fruit to fly to it, play a guided tour that climbs the tree, or regrow it. Filters dim non-matching fruit. |
| `ClubHeroScene` | Two switchable views. **On the pitch:** a real stadium HDRI with projected ground, the real PBR football, a trophy on a marble plinth, a regulation goal with net, waving club flags, contact shadows. **Stadium view:** procedural bowl with ~7,000 instanced seats, ~3,000 spectators doing a wave, floodlights, floating scoreboard. |
| `LandingScene` | One spinning 3D badge per club (real badge as a layered slab), orbiting ball, confetti, bloom. Hover/click shared with the HTML cards. |
| `AmbientScene` | Stars, confetti, floating trophy and real ball behind the decades page. |

Reusable parts in `components/three/`: Football (real glTF), Trophy + plinth, Crest3D, Stadium, Crowd, GoalPost, Flag, Scoreboard, Particles, shared (HDRI environment + bloom).

Render loops pause off-screen, `dpr` is capped at 1.5, and reduced-motion users get static scenes with instant camera moves.

## Third-party 3D assets (CC0, from Poly Haven)

Football model (Amal Kumar) and two stadium HDRIs (Sergej Majboroda, Grzegorz Wronkowski) in `public/models` and `public/hdri`. See `public/CREDITS.md`. The trophy, goal, flags, crowd and stadium bowl are generated in code; no free CC0 trophy or stadium model of suitable quality was found.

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
