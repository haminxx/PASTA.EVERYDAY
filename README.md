# Pasta Everyday

Global pasta codex web app: Corbel dashboard, warp carousel cook start, frosted folder reveal, cook flow, and codex unlock — backed by **Cloudflare Workers** with **R2** (`pasta-everyday-data`) and KV fallback.

## Production (Cloudflare)

**Primary app URL:** https://pasta-everyday.wildkid123456.workers.dev

(`https://pasta-everyday.workers.dev` is not a real hostname — Workers use **`<worker-name>.<account-subdomain>.workers.dev`**. This account subdomain is `wildkid123456`.)

| Service | URL |
|---------|-----|
| **App** (`pasta-everyday`) | https://pasta-everyday.wildkid123456.workers.dev |
| **API** (`pasta-everyday-api`) | https://pasta-everyday-api.wildkid123456.workers.dev |

**Health & API (what the browser uses)**

- `GET https://pasta-everyday-api.wildkid123456.workers.dev/api/v1/health`
- Catalog: `GET https://pasta-everyday-api.wildkid123456.workers.dev/api/v1/catalog` (47 recipes in R2)

The production UI is built with `npm run pages:build:prod`, which sets `NEXT_PUBLIC_API_URL` and a timestamp `BUILD_ID` for cache busting. The browser calls the API worker directly (CORS via `CORS_ORIGIN` on `pasta-everyday-api`).

**Web worker deploy:** `npm run pages:build:prod` → `node scripts/generate-cf-web-deploy.mjs` → Cloudflare MCP `execute`. The deploy injects a `Content-Type` fix for `/_next/static/*` (Workers asset upload serves CSS/JS as `text/plain` without it — Tailwind never applies).

**Catalog:** `npm run catalog:build` regenerates `data/catalog.json` and `worker/src/seed-catalog.json`, then `cd worker && npm run seed` (or R2 put via dashboard/MCP) uploads to `catalog/recipes.json`.

## Quick start (local, no Cloudflare)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without Google sign-in, progress stays in **localStorage** (demo).

## Environment

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_PROXY` | `true` — proxy via Next rewrites (local) |
| `API_URL` | Worker origin for rewrites / SSR (e.g. `http://127.0.0.1:8787`) |
| `NEXT_PUBLIC_API_URL` | API Worker URL in production builds |

Worker secrets via `wrangler secret put`: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`.

Data model and R2 keys: [docs/data-model.md](docs/data-model.md).

## Cloudflare deploy order

### Worker + storage

1. **R2 bucket**: `pasta-everyday-data`
2. **Catalog:** `npm run catalog:build` then `cd worker && npm run seed`
3. **API** (`pasta-everyday-api`): `cd worker && npm run deploy`
4. **App** (`pasta-everyday`): `npm run pages:build:prod` + `generate-cf-web-deploy.mjs` + MCP execute (see above)

Set `CORS_ORIGIN` / `FRONTEND_URL` in `worker/wrangler.toml` to the app URL.

### Pages (optional)

Connect GitHub and use the same build output (`.vercel/output/static`) for a `*.pages.dev` hostname; add Worker routes for `/api/v1` on a custom domain if you want same-origin API.