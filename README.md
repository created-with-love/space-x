# SpaceX Explorer

**A fast, cinematic explorer for SpaceX rockets and launch history.** It is built on Next.js 16 with
Cache Components, so every page is served as static HTML while the data comes from a live API capped
at 15 requests per hour.

**Live:** [space-x-smoky-seven.vercel.app](https://space-x-smoky-seven.vercel.app/)

![Next.js 16](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)
![Deployed on Vercel](https://img.shields.io/badge/Vercel-deployed-000?logo=vercel)

![Home page](docs/home.webp)

| Scroll-driven liftoff scene                      | Launch archive                        |
| ------------------------------------------------ | ------------------------------------- |
| ![Falcon Heavy liftoff scene](docs/liftoff.webp) | ![Launch history](docs/launches.webp) |

<p>
  <img src="docs/mobile-home.webp" width="220" alt="Home on mobile" />
  &nbsp;
  <img src="docs/mobile-liftoff.webp" width="220" alt="Falcon 9 liftoff on mobile" />
</p>

---

## Features

- **Rocket pages** for Falcon 1, Falcon 9, Falcon Heavy and Starship. Each one opens with a full-size
  render that lifts off as you scroll, with a flickering exhaust plume and key specs fading in one
  after another. Below that are the full spec sheet (metric and imperial) and a flight record
  aggregated across every variant of the rocket family.
- **Launch archive** with paginated history, status badges, orbit and launch site.
- **Launch detail pages** showing mission, booster serial and flight number, landing outcome,
  customer, pad, mission patch, links, and a click-to-play webcast.
- **Live home page**: next launch with a T-minus countdown, company stats (success rate, landings,
  success streak), the fleet and the latest launches.
- **Responsive and accessible.** The layout is mobile-first and keyboard-navigable, with a
  skip-link, `aria-current` navigation and semantic tables and definition lists. It honours
  `prefers-reduced-motion` and Save-Data.

## Architecture

```mermaid
flowchart LR
  B[Browser] -->|HTML / RSC payload| CDN[Vercel Edge<br/>static shells + ISR pages]
  CDN -->|miss or revalidate| N[Next.js server<br/>'use cache' functions]
  N -->|≤ a few req/hour| LL2[(Launch Library 2 API)]
```

All data access lives in [`src/lib/data.ts`](src/lib/data.ts) as `'use cache'` functions with an
explicit `cacheLife`. Pages compose those functions, and Partial Prerendering turns every route into a
static shell. Visitors are served from the CDN. The API is called only when a cache entry expires
or a page is visited for the first time.

### Living with a 15 req/hour API

The free tier of Launch Library 2 allows about **15 requests per hour per IP**. That limit shaped
most of the design:

| Decision                                                         | Effect                                                                             |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Company profile and all rocket specs come from **one** request   | The agency endpoint already embeds the full launcher list                          |
| Pagination is a path segment (`/launches/page/7`), not `?page=7` | Each page gets its own ISR entry instead of rendering per request                  |
| Tiered `cacheLife`                                               | Hours for page 1 and upcoming launches; days for older pages and finished launches |
| Launch ids validated (UUID) before any fetch                     | Garbage URLs never spend quota                                                     |
| Minimal `generateStaticParams`                                   | A full production build costs about 3–4 requests                                   |
| Retry once on timeouts and 5xx, **never on 429**                 | Handles a flaky upstream without burning quota                                     |
| Unthrottled `lldev` mirror by default in development             | Local work never touches the production quota                                      |

### Resilience

- **Section-level error boundaries** (`catchError`): if one data block fails, it shows a retry card
  and the rest of the page still renders.
- ISR serves the last good page while a background revalidation fails.
- Build-time param generation falls back to a placeholder, so an API outage cannot fail a deploy.
- Custom 404 and error pages.

## Engineering notes

### Liftoff scene: scroll-driven, compositor-first

[`rocket-liftoff.tsx`](src/components/rocket-liftoff.tsx) pins a viewport-sized stage inside a
section three viewports tall. The rocket travels its own height plus 75% of the viewport over two
viewports of scrolling. Because it moves faster than the page, it reads as a liftoff rather than
plain parallax.

- **Primary path:** native CSS [scroll-driven animations](https://developer.mozilla.org/docs/Web/CSS/CSS_scroll-driven_animations)
  using a named `view-timeline` and `animation-range: contain`. Only `transform` and `opacity` are
  animated, so the motion runs on the compositor and stays exactly in sync with scrolling, with no
  JavaScript involved.
- **Fallback** (browsers without `animation-timeline`): a rAF-throttled scroll handler writes a
  single `--p` custom property, and the same scene is expressed with `calc()` and `clamp()`.
- **Reduced motion:** a static layout with the same content.

### Background video pipeline

- The source clips (1080p, about 9 MB each) are re-encoded to **720p (desktop) and 540p (phones)**
  H.264 with `faststart`. `<source media>` picks the right file. The total dropped from 66 MB to 12 MB.
- Posters are extracted from **the exact first frame**, so there is no visible jump when playback
  starts. They are served through `next/image` with high priority as the LCP element.
- The video mounts on the client and **cross-fades in only once frames are playing**, so buffering
  never shows. It pauses while off-screen. Reduced-motion and Save-Data users get the poster only.
- Media file names are versioned (`earth-720.mp4`) and served with
  `Cache-Control: immutable` for one year.

### Other details

- **Zero-JS-by-default UI.** Only the header, countdown, video backdrop, webcast facade and liftoff
  scene are Client Components.
- **Hydration-safe time.** Dates are formatted in UTC. The countdown and the scroll-aware header
  use `useSyncExternalStore` with a server snapshot instead of `useEffect` plus `setState`.
- **YouTube facade:** only the thumbnail loads until the user clicks play, which keeps about 1 MB of
  player JavaScript off the page.
- **Typed API client** in [`src/lib/ll2`](src/lib/ll2) covering only the fields the UI uses. It is
  marked `server-only`, so the token can never leak into a client bundle.

## Tech stack

| Area      | Choice                                                                    |
| --------- | ------------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, Cache Components, Partial Prefetching, Turbopack) |
| UI        | React 19, Tailwind CSS v4, `next/font` (Geist), `next/image`              |
| Language  | TypeScript (strict)                                                       |
| Data      | [Launch Library 2](https://thespacedevs.com/llapi) by The Space Devs      |
| Quality   | ESLint (`next/core-web-vitals`), Prettier with Tailwind class sorting     |
| Hosting   | Vercel                                                                    |

## Project structure

```
src/
├── app/
│   ├── page.tsx                    # home: hero, next launch, stats, fleet, latest launches
│   ├── rockets/[slug]/page.tsx     # rocket page (all four prerendered)
│   ├── launches/page.tsx           # launch archive, page 1
│   ├── launches/page/[page]/       # further pages (ISR on first visit)
│   ├── launches/[id]/page.tsx      # launch details (ISR on first visit)
│   ├── error.tsx, not-found.tsx, manifest.ts, globals.css
├── components/                     # header/footer, cards, liftoff scene, video backdrop, …
└── lib/
    ├── ll2/                        # typed Launch Library 2 client (server-only)
    ├── data.ts                     # cached data access ('use cache' + cacheLife)
    ├── rockets.ts                  # static rocket catalogue (routes, media, API ids)
    └── format.ts                   # number/date/unit formatting
public/
├── video/                          # 720p/540p loops + first-frame posters
└── rockets/                        # rocket renders
```

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev          # http://localhost:3000, uses the unthrottled dev mirror
```

| Script           | Purpose                              |
| ---------------- | ------------------------------------ |
| `npm run dev`    | Development server                   |
| `npm run build`  | Production build                     |
| `npm start`      | Serve the production build           |
| `npm run check`  | Typecheck, ESLint and Prettier check |
| `npm run format` | Format the codebase                  |

To build locally without using production quota:

```bash
LL2_BASE_URL=https://lldev.thespacedevs.com/2.3.0 npm run build
```

### Environment variables

All variables are optional. See [`.env.example`](.env.example).

| Variable               | Purpose                                                                             |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Absolute base URL for metadata and Open Graph tags                                  |
| `LL2_API_TOKEN`        | Launch Library 2 token; raises the rate limit                                       |
| `LL2_BASE_URL`         | Override the API base (defaults to prod in production builds, dev mirror otherwise) |

## Background

The project started in 2021 as a Create React App study project built on the community r/SpaceX
API. When that API was shut down, the site silently rendered empty pages. In 2026 it was rebuilt
from scratch: a new data source, a server-first architecture designed around a strict rate limit,
and a redesigned UI that brings back the original's signature scrolling rocket, now
compositor-driven.

## Roadmap

- [ ] Playwright end-to-end smoke tests and Vitest unit tests for formatting and pagination
- [ ] Upcoming launches timeline and filtering by rocket or outcome
- [ ] Booster pages (flight history per serial number)
- [ ] Dynamic Open Graph images per launch

## Credits

Launch data comes from [The Space Devs](https://thespacedevs.com/) (Launch Library 2). This is an
unofficial fan project and is not affiliated with or endorsed by Space Exploration Technologies
Corp. All trademarks belong to their respective owners.
