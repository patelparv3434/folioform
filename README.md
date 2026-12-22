# FOLIOFORM — Tactile Bento-Grid Financial Workspace

Independent front-end product concept built for Framer competition showcasing **strict 5-color visual discipline**, **Three.js architectural 3D scenes**, **GSAP + ScrollTrigger + Lenis choreography**, and an **interactive connected bento demo**.

> All financial figures, client names, invoices, and pricing tiers are illustrative sample data.

## Strict 5-Color Palette

| Swatch | Hex | Role |
|---|---|---|
| Deep Indigo | `#3D52A0` | Primary ink, headlines, dark spotlight surfaces, active states |
| Cornflower Blue | `#7091E6` | Brand accent, income bars, focus rings, highlight glows |
| Slate Blue | `#8697C4` | Secondary series, muted UI accents |
| Mist Blue | `#ADBBDA` | Borders, expense bars, plinth faces, muted surfaces |
| Cloud Lavender | `#EDE8F5` | Canvas, elevated glass cards, light ink on `#3D52A0` |

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Server

```bash
npm run build
npm start
```

Runs `server.mjs` with gzip compression, immutable asset caching, `/healthz` health check, `/privacy`, and true HTTP `404` status for unknown routes.

## Deploy to Railway

This repo is pre-configured with [`railway.json`](./railway.json) and `server.mjs` (`0.0.0.0:$PORT`).

### Option A — Railway CLI
```bash
npm i -g @railway/cli
railway login
railway init
railway up
```

### Option B — GitHub → Railway
1. Push this folder to a GitHub repository.
2. Open Railway → **New Project** → **Deploy from GitHub repo**.
3. Railway detects `railway.json` automatically, runs `npm run build`, starts `npm start`, and checks `/healthz`.
