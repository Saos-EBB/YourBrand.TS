[🇬🇧 English](README.md) · 🇩🇪 Deutsch

# YourBrand

Eine White-Label-Community-Plattform, von Grund auf gebaut (NestJS + Next.js): Echtzeit-Chat, Moderation, Abos und pro Mandant ein eigener Silo-Stack, konfiguriert über eine JSON-Datei.

Abschlussprojekt meiner Weiterbildung zum Junior Full-Stack Developer. Öffentlich zum Lesen, nicht zur Wiederverwendung freigegeben (siehe Lizenz).

## Die Kurzfassung

- **Warum:** Fertige Community-Software ist entweder ein Blog mit Plugins oder ein geschlossenes SaaS. Ich wollte wissen, was es braucht, das Ganze selbst zu bauen: Echtzeit, Zahlungen, Moderation, Datenschutz und pro Kunde ein eigenes Aussehen, ohne den Code zu forken.
- **Was ich gebaut habe:** Ein Monorepo mit NestJS-API + WebSocket-Gateway + BullMQ-Worker, Next.js-16-Frontend, PostgreSQL/PostGIS, Redis und S3-kompatiblem Speicher. Eine Codebasis läuft als mehrere gebrandete Mandanten, jeder mit eigener Datenbank, eigenem Bucket, Redis-Namensraum, JWT-Secret und Funktionsumfang. Eine Betreiber-Console verwaltet sie.
- **Der schwierige Teil:** Die Last. Auf einem einzelnen Laptop brach der Stack zuerst bei rund 8.000 gleichzeitigen Usern. Ich habe gemessen statt geraten: k6-Lastgenerator gegen einen replizierten Stack hinter nginx, ein Commit pro Änderung. Den Bruch behob die Lastverteilung (Sockets per `least_conn` statt IP-Hash, größere Verbindungslimits); den größeren Teil der eingesparten Last brachte das Entfernen von Client-Polling (Health-Check alle 30 s, Profil-Heartbeat alle 2 min). Ergebnis: 22.500 gleichzeitige User bestanden (API p95 147 ms), 25.000 nicht. Nebenbei deckte der Test einen echten Bug auf: Chat-Events wurden 15 Minuten nach dem Login still verworfen, weil das Token bei jedem Event neu geprüft wurde. Details und Grenzen der Messung: [`docs/perf/2026-12-01-lasttest-gleichzeitige-user.md`](docs/perf/2026-12-01-lasttest-gleichzeitige-user.md).
- **Als Nächstes:** Trennen, welche Fixes wie viel gebracht haben (Client-Polls vs. Server-Konfiguration), den Generator auf einem zweiten Rechner laufen lassen und die Rechtstexte prüfen lassen. Offene Punkte stehen in [`docs/findings.md`](docs/findings.md).

Gebaut mit Claude Code als Helfer. Ich entscheide, prüfe und teste.

## Features

- **Mandantenfähigkeit (Silo-Modell):** ein Image, konfigurationsgetrieben. Ein Mandant ist ein Ordner mit `tenant.json` (Branding, Farben, Module, Tier). Neuer Mandant = eine Config + ein Befehl. Die Entscheidung gegen Shared-DB/Row-Level-Security ist in [`docs/multitenant.md`](docs/multitenant.md) begründet.
- **Echtzeit-Chat:** Socket.IO mit Redis-Adapter, läuft über mehrere Backend-Instanzen.
- **Auth und Datenschutz:** JWT mit HttpOnly-Refresh-Token, bcrypt, AES-256-verschlüsselte persönliche Daten, gesalzene E-Mail-Hashes, DSGVO-Export, DSGVO-orientierte Einwilligungen.
- **Safeguard-Moderation:** Flag-Listen plus lokaler Klassifizierer stufen Meldungen von 0 bis 5 ein, ein Mod entscheidet. Chats werden nicht anlasslos mitgelesen. Mit Begründung und Widerspruch nach Art des EU Digital Services Act. Siehe [`docs/safeguard.md`](docs/safeguard.md).
- **Zahlungen:** Stripe-Abos und Webhooks; optionales Shop-Modul (Essen, Merch, Lizenz-Keys), bei dem Stripe nur reserviert und auffällige Bestellungen für einen Menschen angehalten werden.
- **Entdecken:** PostGIS-basiertes Matching und ein lokales Schwarzes Brett.
- **Betreiber-Console und Analytics:** Mandanten-Übersicht, `tenant.json`-Editor mit Validierung, Farb-Tokens mit WCAG-Kontrastprüfung, Live-Analytics (KPIs, Funnel, Heatmap Wochentag x Uhrzeit).
- **Engagement-Ebene ("Dark Mode"-Mandanten):** öffentliche Battles, Coin-Ökonomie, Bestenliste.
- **Tiers:** Core / Connect / Premium schalten Module pro Mandant frei.
- **Qualität:** 73 Testdateien (Jest), ESLint, Prüfskript für TypeORM-Queries, Sicherheitsupdates mit GHSA-Bezug in den Commits.

Das Shop-Modul und der Lasttest-Stack (`docker-compose.loadtest.yml`) bleiben in diesem Repo, wie sie waren. Beide werden in eigenen Repos weiterentwickelt.

## Tech-Stack

TypeScript, NestJS 12, TypeORM, BullMQ, Socket.IO, Next.js 16, React, Tailwind, PostgreSQL 16 + PostGIS, Redis, S3-kompatibler Speicher (RustFS), Stripe, Docker Compose, nginx, k6, Playwright (Showcase-Screenshots).

## Schnellstart

Benötigt Docker Compose; für die Mandanten-Console zusätzlich Node und einmal `npm ci` in `backend/`.

```bash
./demo -up        # erzeugt beim ersten Lauf .env-Dateien mit Zufalls-Secrets,
                  # startet Infrastruktur + Default-Mandant + alle Demo-Mandanten + Console (http://localhost:3099)
./demo -ls        # was läuft, mit URLs
./demo -down      # alles stoppen, Daten bleiben
```

Nur der Default-Mandant, von Hand:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker compose up --build
```

Demo-Login (Demo-Daten): `owner@demo.example.com` / `Demo1234!`. Stripe- und Mail-Keys bleiben wirkungslose Platzhalter, die Seeds rufen diese APIs nie auf. Alle Flags: [`docs/demo-cli.txt`](docs/demo-cli.txt). Mehrere Mandanten: `scripts/tenant.sh up all`.

## Demo-Medien (nicht enthalten)

Film-Audio, die Demo-Profilbilder und -Audios, die Sounds des Sperr-Bildschirms und der Admin-Benachrichtigungston sind nicht Teil dieses Repos. Die App läuft auch ohne sie. Eigene Dateien ablegen:

- **Hidden-Zone-Audio:** MP3-Dateien nach `frontend/public/sounds/` legen, mit den Dateinamen aus [`frontend/components/HiddenEntryOverlay.tsx`](frontend/components/HiddenEntryOverlay.tsx). Ohne sie bleibt das Overlay stumm.
- **Demo-Profilbilder:** Bilder nach `backend/demoPfp/` legen, mit den Dateinamen aus `photo_file` in [`backend/src/database/seeds/demo-users.yaml`](backend/src/database/seeds/demo-users.yaml). Der Seed liest sie aus `$DEMO_MEDIA_PATH/demoPfp/` und überspringt fehlende Dateien mit einer Warnung.
- **Demo-Profil-Audio:** Dateien nach `backend/demoAudio/` legen, mit den Dateinamen aus `audio_file` in derselben YAML. Fehlende Dateien werden mit einer Warnung übersprungen.
- **Sperr-Bildschirm-Sounds:** MP3-Dateien nach `frontend/public/ban-audio/` legen und ihre Namen in `banScreen.audioFiles` in [`frontend/config/public.config.ts`](frontend/config/public.config.ts) eintragen. Mit leerer Liste bleibt der Sperr-Bildschirm stumm.
- **Admin-Benachrichtigungston:** Datei unter `frontend/public/sounds/workwork.mp3` ablegen (Name aus [`frontend/hooks/useSocketBus.ts`](frontend/hooks/useSocketBus.ts)). Ohne sie spielt kein Ton.

Die übrigen Demo-Sounds und ihre Quellen stehen in [`ASSETS.md`](ASSETS.md).

## Projektstruktur

```
frontend/   Next.js-App
backend/    NestJS-API, WebSocket-Gateway, Worker, Mandanten-Console (src/console/)
tenants/    pro Mandant eine tenant.json (+ Logo/Favicon)
scripts/    tenant.sh und Hilfsskripte
showcase/   Playwright-Screenshots/Videos je Mandant
docs/       Design-Notizen, Lasttest-Bericht, Safeguard, Findings
```

## Lizenz

Alle Rechte vorbehalten. Der Code ist öffentlich, damit man ihn lesen und prüfen kann; es wird keine Erlaubnis erteilt, ihn zu nutzen, zu kopieren, zu ändern oder weiterzugeben. Siehe [`LICENSE`](LICENSE). Fremde Demo-Medien sind nicht von dieser Lizenz gedeckt, siehe [`ASSETS.md`](ASSETS.md). Städtedaten: [GeoNames](https://www.geonames.org/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (auf Europa erweitert, Spalten angepasst; Datei: `backend/src/database/seeds/cities.csv`).
