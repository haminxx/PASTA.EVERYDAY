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

## Auth

- **Google OAuth 2.0** (primary): `GET /api/v1/auth/google` → `GET /api/v1/auth/google/callback` → sealed HttpOnly `pasta_session` cookie (`SESSION_SECRET`).
- **User id**: `google_<Google sub>` for all `users/{id}/...` R2 keys.
- **Profile**: `users/{id}/profile.json` (email, name, picture).
- **Anonymous**: localStorage-only demo on the Next app; R2 sync endpoints return `401` / `403` without Google session.
- **No Supabase**

## Worker API (`/api/v1/*`)

- `GET /health`
- `GET /auth/google`, `GET /auth/google/callback`, `GET /auth/me`, `POST /auth/logout`
- `GET /catalog`, `GET /catalog/:id`
- `GET|PUT /me/state` (Google session required)
- `POST /variants`, `POST /photos`, `GET /photos/{key...}` (Google session required)
- `POST /recipes/ingest` (stub)

## Pages integration

Set `NEXT_PUBLIC_API_URL` to the Worker origin (e.g. `https://pasta-everyday-api.<account>.workers.dev` or custom route on your domain). Next.js uses local seed + `localStorage` when unset.