# Pasta Everyday

Global pasta codex web app: Corbel dashboard, warp carousel cook start, frosted folder reveal, cook flow, and codex unlock — backed by **Cloudflare Workers** with **R2** (`pasta-everyday-data`) and KV fallback.

## Production (Cloudflare)

**Primary app URL:** https://pasta-everyday-web.wildkid123456.workers.dev

| Service | URL |
|---------|-----|
| **App** | https://pasta-everyday-web.wildkid123456.workers.dev |
| **API** | https://pasta-everyday-api.wildkid123456.workers.dev |

**Health & API (what the browser uses)**

- `GET https://pasta-everyday-api.wildkid123456.workers.dev/api/v1/health`
- Catalog: `GET https://pasta-everyday-api.wildkid123456.workers.dev/api/v1/catalog`

The production UI is built with `npm run pages:build:prod`, which sets `NEXT_PUBLIC_API_URL` so the browser calls the API worker directly (CORS via `CORS_ORIGIN` on `pasta-everyday-api`). Cloudflare’s `*.workers.dev` hostname blocks many same-origin `/api/v1` paths, so same-origin proxying is not used there.

**Web worker deploy:** `node scripts/generate-cf-web-deploy.mjs` then Cloudflare MCP `execute`. The deploy injects a `Content-Type` fix for `/_next/static/*` (Workers asset upload serves CSS/JS as `text/plain` without it — Tailwind never applies).

For a custom domain or Pages URL, you can use Next rewrites (`NEXT_PUBLIC_API_PROXY=true`) and optional Worker routes so `/api/v1/*` shares the app origin.

Catalog is stored in R2 at `catalog/recipes.json` (seeded via `cd worker && npm run seed`).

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
| `NEXT_PUBLIC_API_PROXY` | `true` — proxy `/api/v1/*` to Worker via Next rewrites (recommended local) |
| `API_URL` | Worker origin for rewrites / SSR (e.g. `http://127.0.0.1:8787`) |
| `NEXT_PUBLIC_API_URL` | Optional direct Worker URL (cross-origin; prefer same-origin routes in prod) |
| `YOUTUBE_API_KEY` | Optional ingest stub video search |

Worker secrets via `wrangler secret put`: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`.

Data model and R2 keys: [docs/data-model.md](docs/data-model.md).

## Cloudflare deploy order

### Pages (Next.js UI)

1. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect Git**, choose `haminxx/PASTA.EVERYDAY`, production branch `main`.
2. **Build command:** `npm ci --legacy-peer-deps && npm run build && npx @cloudflare/next-on-pages@1`
3. **Build output directory:** `.vercel/output/static`
4. **Environment variables (production):**

   | Name | Value |
   |------|--------|
   | `NODE_VERSION` | `20` |
   | `NEXT_PUBLIC_API_PROXY` | `true` |
   | `API_URL` | `https://pasta-everyday-api.wildkid123456.workers.dev` |

5. Optional single-hostname API: add a **Worker route** `pasta-everyday.pages.dev/api/v1/*` → Worker `pasta-everyday-api`, then set `API_URL` to `https://pasta-everyday.pages.dev` for same-origin cookies.

Cursor’s Cloudflare MCP connection needs **`page.write`** scope to create Pages projects via API; without it, use the dashboard steps above.

### Worker + storage

1. **Enable R2** in the Cloudflare dashboard (account → R2) when you want object storage instead of KV-only.
2. **R2 bucket**: `pasta-everyday-data`
   ```bash
   cd worker && npm install
   npx wrangler r2 bucket create pasta-everyday-data
   npm run seed
   ```
3. **Worker API** (`pasta-everyday-api`):
   ```bash
   cd worker
   npm run deploy
   ```
   Note the `*.workers.dev` URL → set as `NEXT_PUBLIC_API_URL` on Pages.
4. **Pages** (Next.js): connect GitHub repo, build with `npm run build`, set env vars.
5. **Same domain (optional)**: add a Worker route or custom domain so Pages and API share an origin; otherwise configure CORS via `CORS_ORIGIN` in `worker/wrangler.toml`.

### Google OAuth (sign-in UI)

1. [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → **Credentials** → **OAuth client ID** (Web application).
2. **Authorized redirect URIs** (add every environment you use):

   | Environment | Redirect URI |
   |-------------|----------------|
   | Local (proxy, recommended) | `http://localhost:3000/api/v1/auth/google/callback` |
   | Local (Worker only) | `http://127.0.0.1:8787/api/v1/auth/google/callback` |
   | Production (custom domain) | `https://<your-domain>/api/v1/auth/google/callback` |
   | Production (workers.dev) | `https://pasta-everyday-api.<subdomain>.workers.dev/api/v1/auth/google/callback` |

3. Set secrets on the Worker:
   ```bash
   cd worker
   npx wrangler secret put GOOGLE_CLIENT_ID
   npx wrangler secret put GOOGLE_CLIENT_SECRET
   npx wrangler secret put SESSION_SECRET
   ```
4. Optional vars in `worker/wrangler.toml` or dashboard: `FRONTEND_URL` (e.g. `http://localhost:3000`), `COOKIE_SECURE=true` in production.

**Worker routes:** `GET /api/v1/auth/google` → Google → `GET /api/v1/auth/google/callback` → `pasta_session` cookie → `GET /api/v1/auth/me`, `POST /api/v1/auth/logout`.

Google `sub` maps to R2 user id `google_<sub>` under `users/{id}/`.

## Local Google login test

Terminal 1 — Worker API:

```bash
cd worker && npm run dev
```

Terminal 2 — Next.js (proxy to Worker):

```bash
# .env.local
NEXT_PUBLIC_API_PROXY=true
API_URL=http://127.0.0.1:8787
npm run dev
```

Click **Continue with Google** on the dashboard. After redirect, pantry/codex sync to R2 when signed in.

## Scripts

| Command | Where | Purpose |
|---------|--------|---------|
| `npm run dev` | root | Next.js dev server |
| `npm run build` | root | Production build |
| `npm run dev` | `worker/` | Wrangler dev (API on :8787) |
| `npm run deploy` | `worker/` | Deploy API Worker |
| `npm run seed` | `worker/` | Upload `data/catalog.json` → R2 |

## App routes

- `/` — Dashboard → **Today's pasta** → `/cook/start`
- `/cook/start` — Warp carousel → frosted folder → cook flow
- `/cook/[sessionId]/story|ingredients|steps|complete`
- `/pantry`, `/codex`

## Migration note

Supabase was removed. Former `supabase/schema.sql` is replaced by [docs/data-model.md](docs/data-model.md) and the Worker in `worker/`.