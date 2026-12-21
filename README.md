🇬🇧 English · [🇩🇪 Deutsch](README.de.md)

# YourBrand

A white-label community platform built from scratch (NestJS + Next.js): real-time chat, moderation, subscriptions, and a separate silo stack per tenant, configured by one JSON file.

The final project of my Junior Full-Stack Developer certification. Public so it can be read; not licensed for reuse (see License).

## The short version

- **Why:** Off-the-shelf community software gives you either a blog with plugins or a closed SaaS. I wanted to know what it takes to build the whole thing end to end: real-time, payments, moderation, data protection, and re-skinning it per client without forking the code.
- **What I built:** A monorepo with a NestJS API + WebSocket gateway + BullMQ worker, a Next.js 16 frontend, PostgreSQL/PostGIS, Redis and S3-compatible storage. One codebase runs as several branded tenants, each with its own database, bucket, Redis namespace, JWT secret and feature set. An operator console manages them.
- **The hard part:** Making it hold up under load. On a single laptop the stack first failed at about 8,000 concurrent users. I measured instead of guessing: a k6 load generator against a replicated stack behind nginx, one commit per change. The decisive fix was in the load balancer (sockets balanced by `least_conn` instead of IP hash, bigger worker connection limits); the larger share of the saved load came from removing client polling (health check every 30 s, profile heartbeat every 2 min). Result: 22,500 concurrent users passed (API p95 147 ms), 25,000 failed. Along the way the test also exposed a real bug: chat events were silently dropped 15 minutes after login because the token was re-checked on every event. Details and the limits of the measurement: [`docs/perf/2026-12-01-lasttest-gleichzeitige-user.md`](docs/perf/2026-12-01-lasttest-gleichzeitige-user.md) (German).
- **Next:** Separate which fixes mattered how much (client polls vs. server config), run the generator on a second machine, and get the legal texts reviewed. Open items are tracked in [`docs/findings.md`](docs/findings.md).

Built with Claude Code as a helper. I decide, review and test.

## Features

- **Multi-tenancy (silo model):** one image, config-driven. A tenant is a folder with `tenant.json` (branding, colours, modules, tier). A new tenant is one config plus one command. The decision against shared-DB/row-level-security is documented in [`docs/multitenant.md`](docs/multitenant.md).
- **Real-time chat:** Socket.IO with Redis adapter, works across several backend instances.
- **Auth and data protection:** JWT with HttpOnly refresh tokens, bcrypt, AES-256 encrypted personal data, salted email hashing, GDPR export, GDPR-oriented consent handling.
- **Safeguard moderation:** flag lists plus a local classifier rate reports on a 0-5 scale; a moderator decides. It does not read chats without cause. Includes statements of reasons and appeals in the style of the EU Digital Services Act. See [`docs/safeguard.md`](docs/safeguard.md).
- **Payments:** Stripe subscriptions and webhooks; optional shop module (food, merch, licence keys) where Stripe only reserves and suspicious orders are held for a human.
- **Discovery:** PostGIS-based matching and a local notice board.
- **Operator console and analytics:** tenant overview, `tenant.json` editor with validation, colour tokens with WCAG contrast check, and live analytics (KPIs, funnel, weekday x hour heatmap).
- **Engagement layer ("dark mode" tenants):** public battles, a coin economy, leaderboard.
- **Tiers:** Core / Connect / Premium enable modules per tenant.
- **Quality:** 73 test files (Jest), ESLint, a TypeORM query check script, security updates tracked via commits referencing GHSA advisories.

The shop module and the load-test stack (`docker-compose.loadtest.yml`) stay in this repository as they were. Both are developed further in separate repositories.

## Tech stack

TypeScript, NestJS 12, TypeORM, BullMQ, Socket.IO, Next.js 16, React, Tailwind, PostgreSQL 16 + PostGIS, Redis, S3-compatible storage (RustFS), Stripe, Docker Compose, nginx, k6, Playwright (showcase screenshots).

## Quick start

Requires Docker Compose; for the tenant console also Node and `npm ci` in `backend/`.

```bash
./demo -up        # generates .env files with random secrets on first run,
                  # starts shared infra + default tenant + all demo tenants + console (http://localhost:3099)
./demo -ls        # what is running, with URLs
./demo -down      # stop everything, data stays
```

Just the default tenant, by hand:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker compose up --build
```

Demo login (seeded demo data): `owner@demo.example.com` / `Demo1234!`. Stripe and mail keys stay inert placeholders; the seeds never call those APIs. All flags: [`docs/demo-cli.txt`](docs/demo-cli.txt). Multiple tenants: `scripts/tenant.sh up all`.

## Demo media (not included)

Film audio, the demo profile pictures and audio, the ban-screen sounds and the admin notification sound are not part of this repository. The app runs without them. To use your own files:

- **Hidden-zone audio:** put MP3 files into `frontend/public/sounds/` with the file names used in [`frontend/components/HiddenEntryOverlay.tsx`](frontend/components/HiddenEntryOverlay.tsx). Without them the overlay stays silent.
- **Demo profile pictures:** put images into `backend/demoPfp/` with the file names from `photo_file` in [`backend/src/database/seeds/demo-users.yaml`](backend/src/database/seeds/demo-users.yaml). The seed reads them from `$DEMO_MEDIA_PATH/demoPfp/` and skips missing files with a warning.
- **Demo profile audio:** put files into `backend/demoAudio/` with the file names from `audio_file` in the same YAML. Missing files are skipped with a warning.
- **Ban-screen sounds:** put MP3 files into `frontend/public/ban-audio/` and list their names in `banScreen.audioFiles` in [`frontend/config/public.config.ts`](frontend/config/public.config.ts). With an empty list the ban screen stays silent.
- **Admin notification sound:** put a file at `frontend/public/sounds/workwork.mp3` (name used in [`frontend/hooks/useSocketBus.ts`](frontend/hooks/useSocketBus.ts)). Without it no sound plays.

The remaining demo sounds and their sources are listed in [`ASSETS.md`](ASSETS.md).

## Project structure

```
frontend/   Next.js app
backend/    NestJS API, WebSocket gateway, worker, tenant console (src/console/)
tenants/    one tenant.json (+ logo/favicon) per tenant
scripts/    tenant.sh and helper scripts
showcase/   Playwright screenshots/videos per tenant
docs/       design notes, load-test report, safeguard, findings
```

## License

All rights reserved. The code is public so it can be read and reviewed; no permission is granted to use, copy, modify or distribute it. See [`LICENSE`](LICENSE). Third-party demo media is not covered by this license; see [`ASSETS.md`](ASSETS.md). City data: [GeoNames](https://www.geonames.org/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (extended to Europe, columns adjusted; file: `backend/src/database/seeds/cities.csv`).
