# Hitchlog (Next.js)

The web frontend of [Hitchlog](https://hitchlog.com), a logbook for hitchhiking trips: stories, trips, statistics and
hitchhiker profiles. It replaces `../hitchlog-nextjs` and talks to the Rails API in `../hitchlog-api`.

Stack: Next.js 16 (App Router, Cache Components, Turbopack), React 19, Tailwind CSS 4, shadcn/ui, react-hook-form and
zod, `@vis.gl/react-google-maps`, d3-geo for the world maps, Vitest and Playwright.

## Getting started

You need the API running locally on port 3001 (see `../hitchlog-api/README.md`; it serves the dev database).

```bash
cp .env.local.example .env.local   # then fill in NEXT_PUBLIC_GOOGLE_MAPS_KEY
npm install
npm run dev                        # http://localhost:3002
```

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_API_URL` | The Rails API. Default `http://localhost:3001`. |
| `NEXT_PUBLIC_GOOGLE_MAPS_KEY` | Browser key with the Maps JavaScript API and the **Directions API (Legacy)**. New Google Cloud projects cannot enable the legacy Directions API, so use the existing Hitchlog project. Restrict the key to your referrers. |
| `NEXT_PUBLIC_GOOGLE_MAP_ID` | Map ID for advanced markers. `DEMO_MAP_ID` works in development. |
| `UMAMI_URL`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Optional. Umami analytics (`../hitchlog-api/deploy/umami`). The tracker loads from `/hl/app.js` and sends hits to `/hl/api/send`; `next.config.ts` rewrites both to `UMAMI_URL`. Point `UMAMI_URL` at Umami directly (production: `http://umami:3000` over the shared `umami` Docker network), not through Caddy, or every visitor gets the server's IP. Both are read at build time. Leave them empty to load no tracker. |
| `NEXT_PUBLIC_PHOTO_HOST` | Optional. Prefix for relative photo URLs. Without S3 credentials the local API returns `/uploads/...` paths; set this to the production bucket to see real photos locally. Photos you upload locally are stored in `hitchlog-api/tmp/uploads` and do not show up. |

The API only accepts browser requests from origins in its `CORS_ORIGINS` (development allows `localhost:3000` and
`localhost:3002`). Add the production origin there before deploying this app.

## Scripts

```bash
npm run dev         # dev server on :3002
npm run build       # production build
npm run lint        # eslint
npm run typecheck   # tsc --noEmit
npm test            # vitest (src/**/*.test.ts)
npm run test:e2e    # playwright (e2e/), starts the dev server if it is not running
```

The end-to-end tests run against the local API and its data. `e2e/edit-ride.spec.ts` logs in and edits a ride, so it
is skipped unless you point it at a local test account and one of its trips:

```bash
E2E_EMAIL=you@example.com E2E_PASSWORD=… E2E_TRIP=hitchhiking-trip-from-berlin-to-leipzig-123 npm run test:e2e
```

It restores the ride title afterwards. Run `npx playwright install chromium` once if Playwright asks for a browser.

## How it fits together

- **Routes** live in `src/app`. Public pages (`/`, `/stories`, `/trips`, `/trips/[id]`, `/hitchhikers`,
  `/statistics`) are cached; pages for logged-in users (`/trips/new`, `/trips/[id]/edit`, `/settings/profile`,
  `/hitchhikers/[username]/send_message`) read the session and redirect to `/login?next=…` without one.
- **Reading data.** `src/lib/api/public.ts` holds the cached fetchers (`"use cache"` with `cacheTag`/`cacheLife`).
  `src/lib/api/server.ts` reads the visitor's token from the `authToken` cookie for per-visitor data. Runtime data
  always sits behind `<Suspense>`, as Cache Components require.
- **Writing data.** The browser calls the Rails API directly with the JWT (`src/lib/api/client.ts`), so uploads go
  straight to Rails and its per-IP rate limits stay meaningful. Afterwards it calls a server action in
  `src/app/actions.ts` that expires the affected cache tags, so the next render shows the change.
- **API wrappers** are in `src/lib/api/endpoints/*`, one file per resource. Rails error shapes become `ApiError`.
- **Logging a trip** is two steps. `TripRouteForm` (step 1) creates the trip with its rides; the route comes from
  Google Directions and can be dragged (`RouteEditor`), and the dragged waypoints, polyline, distance and km per
  country are saved. `TripEditor` and `RideEditor` (step 2, `/trips/[id]/edit`) fill in each ride: experience,
  vehicle, driver, waiting time, story, photo (downscaled in the browser to 1600 px), YouTube link and tags.
- **Maps.** Trip routes are drawn from the saved polyline, or through the legacy saved waypoints with OSRM. Place
  search uses Photon and reverse geocoding uses Nominatim (OpenStreetMap). World maps are server-rendered SVG.
- **Charts** (`src/components/charts`) are plain HTML/CSS. Their colours (`--viz-*` in `globals.css`) were checked for
  colour-vision deficiency and contrast in light and dark mode; keep the slot order when adding charts.
- **Vocabulary** (experiences, vehicles, driver genders, company) is defined once in `src/lib/domain.ts` and matches
  the Rails constants.

Google has deprecated `DirectionsService` and `DirectionsRenderer` (February 2026) but not discontinued them. The
route editor uses both; plan a move to the Routes API before Google announces an end date.
