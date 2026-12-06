# Pasta Everyday

Global pasta codex web app: Corbel dashboard, warp carousel cook start, frosted folder reveal, cook flow, and codex unlock — backed by **Cloudflare Workers + R2** (no Supabase).

## Quick start (local, no Cloudflare)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Progress uses **localStorage** until `NEXT_PUBLIC_API_URL` is set.

## Environment

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_URL` | Worker API base (e.g. `http://localhost:8787` or production Workers URL) |
| `API_URL` | Optional server-side override for Next.js catalog fetches |
| `YOUTUBE_API_KEY` | Optional ingest stub video search |

Data model and R2 keys: [docs/data-model.md](docs/data-model.md).

## Cloudflare deploy order

1. **Enable R2** in the Cloudflare dashboard (account → R2).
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

### Auth

- MVP: `POST /api/v1/auth/session` (anonymous cookie + `X-Pasta-User-Id`).
- Production: put **Cloudflare Access** in front of the app, or implement Google OAuth in the Worker (stub at `GET /api/v1/auth/google`).

## Local Worker + R2 dev

```bash
cd worker
npm install
npm run dev
```

In another terminal, set `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:8787
```

Run `npm run dev` at the repo root. User state and photos sync to the local R2 simulator when the bucket binding is active.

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