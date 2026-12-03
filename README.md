# Doomsday Protocol

**Every universe. Every hero. One Doom.** An unofficial, fan-made preparation guide for *Avengers: Doomsday*.

The site includes a curated watchlist, local movie and episode progress, a budget-aware viewing planner, a multiverse timeline, character dossiers, fourteen concept explainers, fifteen visual themes, optional TMDB poster enrichment, and an installable PWA shell. It works without a backend or TMDB credentials for its core functions.

## Start locally

Requires Node.js 22 and pnpm 10.

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`. Production:

```bash
pnpm build
pnpm start
```

`pnpm build` runs strict TypeScript checking before compiling. Run checks separately with `pnpm lint`, `pnpm test`, and `pnpm e2e` (the last starts a local browser server).

## Environment

Copy `.env.example` to `.env.local` for local development or `.env` for Compose. The only public variable is `NEXT_PUBLIC_SITE_URL`. `TMDB_API_KEY` or `TMDB_READ_ACCESS_TOKEN` may be set server-side to enrich posters and basic metadata. Tokens are never sent to the browser. Without a key, the route returns an unavailable response and original local art remains visible.

The U.S. countdown defaults to December 18, 2026, with a configurable ISO timestamp and region label in Settings. The published U.S. theatrical date is supported by [Disney’s fall 2026 slate](https://thewaltdisneycompany.com/news/disney-movies-theaters-fall-2026/). Confirm local showtimes independently.

## Deploy on Vercel

1. Push this repository to GitHub and select **Add New → Project** in Vercel.
2. Import `Rajesh2431/road-to-doomsday`, keep the root directory as `.` and the detected **Next.js** framework, and name the project `doomsday-protocol` if Vercel accepts it.
3. Keep the default pnpm install and the repository's `pnpm build` script. The lockfile and `packageManager` field pin pnpm 10.
4. Deploy. The watchlist, progress, and original artwork work without environment variables. Add `TMDB_READ_ACCESS_TOKEN` or `TMDB_API_KEY` in Vercel's Environment Variables only if you want TMDB metadata. Set `NEXT_PUBLIC_SITE_URL` only when you have a custom domain; otherwise canonical metadata uses Vercel's production URL.

The `.vercel.app` project address is allocated when Vercel creates the project; a search result cannot reserve or guarantee it. The fan-project disclaimer remains visible on the site.

## Docker and Ubuntu VPS

```bash
docker compose up -d --build
docker compose ps
```

The service listens on port 3000 and exposes `/api/health`. On Ubuntu, install Docker Engine and its Compose plugin, clone this project, set `NEXT_PUBLIC_SITE_URL=https://your-domain`, and run the Compose command. Put [deploy/nginx.conf.example](deploy/nginx.conf.example) in `/etc/nginx/sites-available/`, replace the hostname and certificate paths, enable the site, then obtain a TLS certificate with Certbot and reload Nginx. Keep port 3000 bound to localhost or firewalled when Nginx fronts the service.

## Data and editorial boundaries

The watch order, priorities, relevance notes, continuity groups, and approximate local runtimes are editorial. They are not Marvel recommendations or confirmed plot connections. Actor announcements are based on [Disney’s Marvel Studios cast notice](https://thewaltdisneycompany.com/news/marvel-studios-avengers-doomsday-cast/), its [2026 Comic-Con presentation](https://thewaltdisneycompany.com/news/marvel-studios-comic-con-2026/), and the [2026 D23 showcase](https://thewaltdisneycompany.com/news/d23-2026-disney-entertainment-showcase/); a named actor does not by itself confirm every story detail. Streaming availability is not asserted.

All progress is in browser localStorage under a versioned Zustand snapshot. Export and import JSON in Settings before clearing browser data. Version 1 snapshots migrate to version 2. The PWA caches visited pages and static assets, with a generic offline fallback. A first online visit is needed to populate the cache.

This product uses the TMDB API but is not endorsed or certified by TMDB. TMDB imagery appears only when a configured credential succeeds. [TMDB’s attribution terms](https://developer.themoviedb.org/docs/faq) apply. No Marvel film audio or poster files are bundled. The interface mask and icons are original project art.

## Project map

- `src/app`: routes, metadata, server API, manifest
- `src/components`: shell, watchlist cards, cinematic UI, lazy 3D scene
- `src/data`: editorial titles, characters, concepts, timeline, themes
- `src/lib`: pure progress, filtering, countdown, scheduling, import logic
- `src/stores`: versioned browser state
- `public`: original art, app icons, service worker, offline fallback
- `tests`: unit tests; `e2e`: browser tests

## Current limitations

Local fallback runtimes are approximate; television episodes use evenly divided runtime estimates until enriched. TMDB metadata and regional streaming catalogs need valid external services. Story recap text is intentionally sparse where a reliable editorial review has not been completed. The planner preserves selected story dependencies and day budgets, but manual rescheduling currently checks capacity only. Browser support for CSS View Transitions and WebGL varies; the interface has CSS/SVG fallbacks and a reduced-motion mode.
