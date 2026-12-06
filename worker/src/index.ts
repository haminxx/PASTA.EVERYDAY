import type { Env, LocalAppState } from "./types";
import seedCatalog from "./seed-catalog.json";

const CATALOG_KEY = "catalog/recipes.json";

function corsHeaders(origin: string | null, env: Env) {
  const allowed = env.CORS_ORIGIN ?? "*";
  const o = allowed === "*" ? (origin ?? "*") : allowed;
  return {
    "Access-Control-Allow-Origin": o,
    "Access-Control-Allow-Methods": "GET,PUT,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Pasta-User-Id",
    "Access-Control-Allow-Credentials": "true",
  };
}

function json(data: unknown, init: ResponseInit = {}, origin: string | null, env: Env) {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  Object.entries(corsHeaders(origin, env)).forEach(([k, v]) => headers.set(k, v));
  return new Response(JSON.stringify(data), { ...init, headers });
}

function getUserId(request: Request): string {
  const header = request.headers.get("X-Pasta-User-Id");
  if (header && /^[a-zA-Z0-9_-]{8,64}$/.test(header)) return header;
  const cookie = request.headers.get("Cookie")?.match(/pasta_uid=([^;]+)/)?.[1];
  if (cookie && /^[a-zA-Z0-9_-]{8,64}$/.test(cookie)) return cookie;
  return "";
}

function userStateKey(userId: string) {
  return `users/${userId}/state.json`;
}

async function readCatalog(env: Env) {
  const obj = await env.PASTA_BUCKET.get(CATALOG_KEY);
  if (obj) return obj.json();
  await env.PASTA_BUCKET.put(CATALOG_KEY, JSON.stringify(seedCatalog), {
    httpMetadata: { contentType: "application/json" },
  });
  return seedCatalog;
}

async function readUserState(env: Env, userId: string): Promise<LocalAppState | null> {
  const obj = await env.PASTA_BUCKET.get(userStateKey(userId));
  if (!obj) return null;
  return obj.json() as Promise<LocalAppState>;
}

function defaultState(catalogRecipes: unknown[]): LocalAppState {
  return {
    pantry: [],
    codex: [],
    sessions: [],
    recipes: catalogRecipes as LocalAppState["recipes"],
    cooksCompleted: 0,
    lastPastaIndex: -1,
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin, env) });
    }

    try {
      if (url.pathname === "/api/v1/health") {
        return json({ ok: true, service: "pasta-everyday-api" }, {}, origin, env);
      }

      if (url.pathname === "/api/v1/auth/session" && request.method === "POST") {
        const id = crypto.randomUUID().replace(/-/g, "").slice(0, 24);
        const headers = new Headers(corsHeaders(origin, env));
        headers.set(
          "Set-Cookie",
          `pasta_uid=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000`
        );
        return json({ userId: id, mode: "anonymous" }, { headers }, origin, env);
      }

      if (url.pathname === "/api/v1/auth/google" && request.method === "GET") {
        return json(
          {
            ok: false,
            mode: "stub",
            message:
              "Google OAuth via Worker is not wired in MVP. Use Cloudflare Access in front of the app or POST /api/v1/auth/session for anonymous ID.",
            docs: "https://developers.cloudflare.com/cloudflare-one/policies/access/",
          },
          { status: 501 },
          origin,
          env
        );
      }

      if (url.pathname === "/api/v1/catalog" && request.method === "GET") {
        const catalog = (await readCatalog(env)) as { recipes: unknown[] };
        return json({ recipes: catalog.recipes ?? catalog }, {}, origin, env);
      }

      const catalogMatch = url.pathname.match(/^\/api\/v1\/catalog\/([^/]+)$/);
      if (catalogMatch && request.method === "GET") {
        const id = catalogMatch[1];
        const catalog = (await readCatalog(env)) as { recipes: { id: string; slug: string }[] };
        const recipe = catalog.recipes?.find((r) => r.id === id || r.slug === id);
        if (!recipe) return json({ error: "Not found" }, { status: 404 }, origin, env);
        return json({ recipe }, {}, origin, env);
      }

      const userId = getUserId(request);
      if (url.pathname === "/api/v1/me/state") {
        if (!userId) return json({ error: "Missing user id" }, { status: 401 }, origin, env);
        if (request.method === "GET") {
          const catalog = (await readCatalog(env)) as { recipes: unknown[] };
          const state = (await readUserState(env, userId)) ?? defaultState(catalog.recipes);
          return json({ state }, {}, origin, env);
        }
        if (request.method === "PUT") {
          const body = (await request.json()) as { state: LocalAppState };
          await env.PASTA_BUCKET.put(userStateKey(userId), JSON.stringify(body.state), {
            httpMetadata: { contentType: "application/json" },
          });
          return json({ ok: true }, {}, origin, env);
        }
      }

      if (url.pathname === "/api/v1/variants" && request.method === "POST") {
        if (!userId) return json({ error: "Missing user id" }, { status: 401 }, origin, env);
        const body = (await request.json()) as {
          parentId: string;
          variant: unknown;
          missingIngredients: string[];
          substitutes: Record<string, string>;
        };
        const key = `users/${userId}/variants/${(body.variant as { id: string }).id}.json`;
        await env.PASTA_BUCKET.put(key, JSON.stringify(body), {
          httpMetadata: { contentType: "application/json" },
        });
        return json({ ok: true, key }, {}, origin, env);
      }

      if (url.pathname === "/api/v1/recipes/ingest" && request.method === "POST") {
        return json(
          {
            ok: true,
            status: "stub",
            message: "Use Worker cron or manual upload to catalog/recipes.json",
          },
          {},
          origin,
          env
        );
      }

      if (url.pathname === "/api/v1/photos" && request.method === "POST") {
        if (!userId) return json({ error: "Missing user id" }, { status: 401 }, origin, env);
        const form = await request.formData();
        const file = form.get("file");
        const sessionId = String(form.get("sessionId") ?? "unknown");
        if (!(file instanceof File)) {
          return json({ error: "file required" }, { status: 400 }, origin, env);
        }
        const ext = file.type.includes("png") ? "png" : "jpg";
        const key = `photos/${userId}/${sessionId}-${Date.now()}.${ext}`;
        await env.PASTA_BUCKET.put(key, await file.arrayBuffer(), {
          httpMetadata: { contentType: file.type || "image/jpeg" },
        });
        const photoUrl = `${url.origin}/api/v1/photos/${encodeURIComponent(key)}`;
        return json({ ok: true, key, photoUrl }, {}, origin, env);
      }

      const photoMatch = url.pathname.match(/^\/api\/v1\/photos\/(.+)$/);
      if (photoMatch && request.method === "GET") {
        const key = decodeURIComponent(photoMatch[1]);
        if (!key.startsWith("photos/")) {
          return json({ error: "Forbidden" }, { status: 403 }, origin, env);
        }
        const obj = await env.PASTA_BUCKET.get(key);
        if (!obj) return json({ error: "Not found" }, { status: 404 }, origin, env);
        const headers = new Headers(corsHeaders(origin, env));
        obj.writeHttpMetadata(headers);
        headers.set("Cache-Control", "public, max-age=86400");
        return new Response(obj.body, { headers });
      }

      return json({ error: "Not found" }, { status: 404 }, origin, env);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Unknown error";
      return json({ error: message }, { status: 500 }, origin, env);
    }
  },
};