# Doomsday Protocol implementation plan

## Product and design

An unofficial, locally persistent viewing mission for fans preparing for *Avengers: Doomsday*. The visual language is a Latverian command console: near-black green, engraved metallic lines, one large original armored mask illustration, condensed titles, and restrained green signal lighting. Theme selection changes typography, shape, texture, environmental illustration, animation, and navigation in addition to color.

## Architecture

Next.js App Router supplies pages, metadata, and optional TMDB route handlers. Curated TypeScript data remains usable offline. A versioned Zustand store owns viewing state and preferences. Pure library functions calculate progress, filters, countdowns, achievements, episode state, and budget-aware viewing plans. The interactive pages share a responsive mission shell.

## Delivery order

1. Scaffold, central types, seed titles and 15 typed themes.
2. Write failing unit tests for progress, schedule, countdown, filters, persistence validation, episodes, achievements, and spoilers; implement the pure modules.
3. Build the responsive shell and cinematic landing page, then the watchlist, details, schedules, progress, themes, and settings.
4. Add timeline, universes, characters, concepts, Doom dossier, trailers, about, and route states.
5. Add optional server-only TMDB, manifest, offline service worker, icons, SEO, deployment files, and documentation.
6. Run lint, types, unit tests, build, browser tests and inspect desktop, laptop, tablet and mobile captures; repair found issues.

## Editorial boundaries

The seeded watch order is an editorial recommendation, not an official Marvel guide. Plot relationships and casting claims must distinguish confirmed information from background context or uncertainty. Runtime and episode counts in local fallback data are estimates until sourced or enriched. No unsourced official poster, soundtrack, trailer, or streaming claim is shown.
