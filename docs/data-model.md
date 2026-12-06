# Pasta Everyday — data model (R2 + JSON)

No Supabase/D1 in MVP. All persistent data lives in **Cloudflare R2** as JSON blobs and images, accessed through the **`pasta-everyday-api`** Worker.

## R2 key layout

| Key pattern | Content |
|-------------|---------|
| `catalog/recipes.json` | `{ version, recipes: PastaRecipe[] }` — global catalog (seeded from `data/catalog.json`) |
| `users/{userId}/state.json` | `LocalAppState` — pantry, codex, sessions, variant recipes, counters |
| `users/{userId}/variants/{variantId}.json` | Variant metadata payload (parent id, substitutes, variant recipe) |
| `photos/{userId}/{sessionId}-{timestamp}.jpg` | Cook completion uploads (served via Worker GET) |

## `LocalAppState` shape

Same as the browser `localStorage` fallback (`src/lib/types.ts`):

- `pantry`, `codex`, `sessions`, `recipes`, `cooksCompleted`, `lastPastaIndex`

## Auth (MVP)

- **Anonymous**: `POST /api/v1/auth/session` sets `pasta_uid` HttpOnly cookie; client also sends `X-Pasta-User-Id`.
- **Google OAuth**: stub at `GET /api/v1/auth/google` — use **Cloudflare Access** in production or extend Worker with OAuth.
- **No Supabase**

## Worker API (`/api/v1/*`)

- `GET /health`
- `GET /catalog`, `GET /catalog/:id`
- `GET|PUT /me/state`
- `POST /variants`
- `POST /photos`, `GET /photos/{key...}`
- `POST /recipes/ingest` (stub)

## Pages integration

Set `NEXT_PUBLIC_API_URL` to the Worker origin (e.g. `https://pasta-everyday-api.<account>.workers.dev` or custom route on your domain). Next.js uses local seed + `localStorage` when unset.