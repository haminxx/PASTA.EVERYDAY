# Pasta Everyday

Global pasta codex web app: Corbel-style dashboard, frosted-folder daily reveal, ingredient substitutions → variant recipes, step-by-step cooking with YouTube embeds, and codex unlock via photo upload.

## Quick start (no secrets)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Seed recipes and progress use **localStorage** until Supabase env vars are set.

## Environment

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser client |
| `SUPABASE_SERVICE_ROLE_KEY` | Server API routes (optional) |
| `YOUTUBE_API_KEY` | Optional ingest stub video search |

### Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/schema.sql` in the SQL editor.
3. **Authentication → Providers → Google**: enable Google OAuth; add redirect URLs for local and production.
4. Ensure public storage bucket `cook-photos` exists (schema includes insert).

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm start` — run production build locally

## Deploy on Cloudflare Pages (free `*.pages.dev`)

1. Push this repo to GitHub.
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → Connect Git.
3. Build settings (Next.js):
   - Build command: `npx @cloudflare/next-on-pages@1`
   - Build output directory: `.vercel/output/static`
   - Node version: 20+
4. Add environment variables in the Pages project settings (same as `.env.example`).
5. After deploy, your app is live at `https://<project-name>.pages.dev`.

Alternatively install `@cloudflare/next-on-pages` and `wrangler`, build locally, then `npx wrangler pages deploy .vercel/output/static`.

## App routes

- `/` — Dashboard (Corbel shell; **Today's pasta** → `/cook/start`)
- `/cook/start` — **Warp Carousel** pasta picker → frosted folder → story flow (`?today=1`, `?recipe=<id>`)
- `/cook` — Cook hub / catalog shortcuts to warp start
- `/cook/[sessionId]/story|ingredients|steps|complete` — Full cook flow
- `/pantry` — Pantry & shopping hints
- `/codex` — Locked / unlocked pasta collection

## API

- `GET /api/recipes` — List recipes (seed or Supabase)
- `GET /api/recipes/[id]` — Single recipe
- `POST /api/recipes/variants` — Persist variant (no-op without Supabase)
- `POST /api/recipes/ingest` — Ingestion stub (+ optional YouTube lookup)

## UI components

- `src/components/ui/corbel-sales-dashboard.tsx` — Main shell (sage/mono, Pasta Everyday branding)
- `src/components/ui/warp-carousel.tsx` — Louis Studios–style warp carousel (`WarpCarousel`, `WarpCard`, `WARP_CAROUSEL_CARDS`)
- `src/components/ui/frosted-folder-lookbook.tsx` — Recipe reveal after carousel selection
