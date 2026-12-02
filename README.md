# SpaceX Explorer

An unofficial fan site about SpaceX rockets and launch history: specs and flight records for
Falcon 1, Falcon 9, Falcon Heavy and Starship, plus a paginated archive of every past launch with
mission details and webcasts.

## Stack

- **Next.js 16** (App Router, Cache Components / Partial Prerendering, Turbopack)
- **React 19**, **TypeScript**
- **Tailwind CSS v4**
- Data: [Launch Library 2](https://thespacedevs.com/llapi) by The Space Devs

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

| Script           | What it does                        |
| ---------------- | ----------------------------------- |
| `npm run build`  | Production build                    |
| `npm start`      | Serve the production build          |
| `npm run check`  | Typecheck + ESLint + Prettier check |
| `npm run format` | Format everything with Prettier     |

See [`.env.example`](.env.example) for optional environment variables.

## Data & caching

The original r/SpaceX API (`api.spacexdata.com`) the project was built on has been shut down,
which is why the old version rendered empty pages. Data now comes from Launch Library 2.

LL2's free tier allows **~15 requests per hour per IP**, so the app is built around caching:

- All API calls live in [`src/lib/data.ts`](src/lib/data.ts) as `'use cache'` functions with an
  explicit `cacheLife` (company/latest launches: hours; older pages and finished launches: days).
- Every route is prerendered: `/`, `/launches` and `/rockets/*` at build time, and
  `/launches/page/[n]` and `/launches/[id]` incrementally on first visit (ISR). Pagination is a path
  segment rather than `?page=` precisely so that each page can be ISR-cached.
- Company info and all rocket specs come from a single request (the agency endpoint includes the
  launcher list). Rocket launch stats are aggregated across every variant of a family.
- Invalid launch ids are rejected before hitting the API.
- In development the unthrottled `lldev` mirror is used by default (its data is a bit stale).

A full production build makes about 3–4 API requests.

## Project structure

```
src/
  app/                 routes (home, rockets/[slug], launches, launches/page/[page], launches/[id])
  components/          UI components (header, footer, cards, YouTube facade, countdown…)
  lib/
    ll2/               typed Launch Library 2 client
    data.ts            cached data access
    rockets.ts         static rocket catalogue (nav, media, LL2 config ids)
    format.ts          number/date formatting (UTC, hydration-safe)
public/
  video/               720p background loops + poster frames
  rockets/             rocket renders
```

## Deployment

Designed for Vercel (zero config). Set `NEXT_PUBLIC_SITE_URL` to the production URL, and
optionally `LL2_API_TOKEN` for a higher API rate limit.
