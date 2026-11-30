# Redmoor United — Club Chronology

Interactive history of a (fictional) football club: Next.js 14 App Router, Tailwind, React Three Fiber, Framer Motion, Zustand.

## Run

```bash
npm install
npm run dev      # http://localhost:4000
npm run build && npm start   # production, also on port 4000
```

## Structure

```
app/          layout, home (/), /decades, loading skeleton, 404
components/   Hero, Timeline, TimelineCard, Filter, ThreeScene, StatsStrip, DecadeGrid, Header, Footer, ...
data/         timeline.ts (34 events), club.ts
lib/          types.ts, utils.ts (categories/colours/helpers), store.ts (Zustand filters + active decade)
```

## Customising

- **Rebrand:** edit `data/club.ts`, the `club` colours in `tailwind.config.ts`, and `components/Crest.tsx`.
- **Events:** add objects to `data/timeline.ts` (auto-sorted). Optional `image` and `link` fields render in the card.
- **3D:** `components/ThreeScene.tsx` is commented. Models are procedural (no downloads). To use a real ball texture, replace `useBallTexture` with drei's `useTexture("/ball.jpg")`.

## Extending with a CMS or API

- **Headless CMS (Sanity, Contentful, Payload):** model `TimelineEvent` as a document type; in a server component replace the `timeline` import with a fetch, e.g. `const events = await client.fetch(query)`, and pass `events` as a prop to `Timeline`/`DecadeGrid` (they currently import the data directly). Use `revalidate` or webhooks for ISR.
- **football-data.org:** register for a free API key, keep it server-side (`FOOTBALL_DATA_KEY`), and call `https://api.football-data.org/v4/teams/{id}` plus `/matches` from a route handler (`app/api/.../route.ts`) with caching. Map honours/matches into `TimelineEvent` objects with `category: "trophy"` or `"record"` and merge with curated events. Respect the free-tier rate limit (10 req/min) by caching.
- **Database:** Postgres/Supabase table with the same columns as `TimelineEvent`; expose via a route handler and fetch on the server.
