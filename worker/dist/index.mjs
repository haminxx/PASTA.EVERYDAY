// src/auth.ts
var SESSION_COOKIE = "pasta_session";
var STATE_COOKIE = "oauth_state";
function base64UrlEncode(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (const b of u8) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function base64UrlDecode(s) {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - s.length % 4);
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function hmacKey(secret) {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}
async function sealSession(user, env, maxAgeSec = 60 * 60 * 24 * 30) {
  const secret = env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET not configured");
  const payload = {
    ...user,
    exp: Math.floor(Date.now() / 1e3) + maxAgeSec
  };
  const body = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await hmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return `${body}.${base64UrlEncode(sig)}`;
}
async function openSession(token, env) {
  if (!token || !env.SESSION_SECRET) return null;
  const [body, sigPart] = token.split(".");
  if (!body || !sigPart) return null;
  const key = await hmacKey(env.SESSION_SECRET);
  const sigBytes = base64UrlDecode(sigPart);
  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    sigBytes,
    new TextEncoder().encode(body)
  );
  if (!valid) return null;
  try {
    const json2 = new TextDecoder().decode(base64UrlDecode(body));
    const data = JSON.parse(json2);
    if (data.exp && data.exp < Math.floor(Date.now() / 1e3)) return null;
    return {
      userId: data.userId,
      sub: data.sub,
      email: data.email,
      name: data.name,
      picture: data.picture
    };
  } catch {
    return null;
  }
}
function getSessionToken(request) {
  return request.headers.get("Cookie")?.match(/pasta_session=([^;]+)/)?.[1];
}
function cookieFlags(env, request) {
  const secure = env.COOKIE_SECURE === "true" || request.url.startsWith("https:");
  return `Path=/; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}
function setSessionCookie(token, env, request, maxAge = 60 * 60 * 24 * 30) {
  return `${SESSION_COOKIE}=${token}; ${cookieFlags(env, request)}; Max-Age=${maxAge}`;
}
function clearSessionCookie(env, request) {
  return `${SESSION_COOKIE}=; ${cookieFlags(env, request)}; Max-Age=0`;
}
function setOAuthStateCookie(state, env, request) {
  return `${STATE_COOKIE}=${state}; ${cookieFlags(env, request)}; Max-Age=600`;
}
function getOAuthState(request) {
  return request.headers.get("Cookie")?.match(/oauth_state=([^;]+)/)?.[1];
}
function clearOAuthStateCookie(env, request) {
  return `${STATE_COOKIE}=; ${cookieFlags(env, request)}; Max-Age=0`;
}
function googleUserId(sub) {
  return `google_${sub}`;
}
function redirectUri(request, env) {
  if (env.OAUTH_REDIRECT_URI) return env.OAUTH_REDIRECT_URI;
  const url = new URL(request.url);
  return `${url.origin}/api/v1/auth/google/callback`;
}
async function startGoogleOAuth(request, env) {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return Response.json(
      {
        error: "Google OAuth not configured",
        hint: "Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET as Worker secrets"
      },
      { status: 503 }
    );
  }
  const url = new URL(request.url);
  const returnTo = url.searchParams.get("returnTo") ?? env.FRONTEND_URL ?? "/";
  const state = crypto.randomUUID();
  const statePayload = base64UrlEncode(
    new TextEncoder().encode(JSON.stringify({ state, returnTo }))
  );
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri(request, env),
    response_type: "code",
    scope: "openid email profile",
    state: statePayload,
    access_type: "online",
    prompt: "select_account"
  });
  const headers = new Headers();
  headers.set("Location", `https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  headers.append("Set-Cookie", setOAuthStateCookie(state, env, request));
  return new Response(null, { status: 302, headers });
}
async function handleGoogleCallback(request, env) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const stateParam = url.searchParams.get("state");
  const storedState = getOAuthState(request);
  if (!code || !stateParam || !storedState) {
    return Response.redirect(`${env.FRONTEND_URL ?? "/"}?auth_error=missing_params`, 302);
  }
  let returnTo = env.FRONTEND_URL ?? "/";
  try {
    const parsed = JSON.parse(
      new TextDecoder().decode(base64UrlDecode(stateParam))
    );
    if (parsed.state !== storedState) {
      return Response.redirect(`${returnTo}?auth_error=state_mismatch`, 302);
    }
    if (parsed.returnTo) returnTo = parsed.returnTo;
  } catch {
    return Response.redirect(`${returnTo}?auth_error=bad_state`, 302);
  }
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID ?? "",
      client_secret: env.GOOGLE_CLIENT_SECRET ?? "",
      redirect_uri: redirectUri(request, env),
      grant_type: "authorization_code"
    })
  });
  if (!tokenRes.ok) {
    return Response.redirect(`${returnTo}?auth_error=token_exchange`, 302);
  }
  const tokenJson = await tokenRes.json();
  if (!tokenJson.access_token) {
    return Response.redirect(`${returnTo}?auth_error=no_token`, 302);
  }
  const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokenJson.access_token}` }
  });
  if (!userRes.ok) {
    return Response.redirect(`${returnTo}?auth_error=userinfo`, 302);
  }
  const profile = await userRes.json();
  const user = {
    userId: googleUserId(profile.sub),
    sub: profile.sub,
    email: profile.email ?? "",
    name: profile.name ?? profile.email ?? "Pasta cook",
    picture: profile.picture
  };
  const sealed = await sealSession(user, env);
  const headers = new Headers();
  headers.append("Set-Cookie", setSessionCookie(sealed, env, request));
  headers.append("Set-Cookie", clearOAuthStateCookie(env, request));
  headers.set("Location", returnTo);
  return new Response(null, { status: 302, headers });
}

// src/storage.ts
async function storageGetText(env, key) {
  if (env.PASTA_BUCKET) {
    try {
      const obj = await env.PASTA_BUCKET.get(key);
      if (!obj) return null;
      return await obj.text();
    } catch {
    }
  }
  if (env.PASTA_KV) return env.PASTA_KV.get(key);
  return null;
}
async function storagePutText(env, key, body, contentType = "application/json") {
  if (env.PASTA_BUCKET) {
    try {
      await env.PASTA_BUCKET.put(key, body, {
        httpMetadata: { contentType }
      });
      return;
    } catch {
    }
  }
  if (env.PASTA_KV) await env.PASTA_KV.put(key, body);
}
async function storageGetBytes(env, key) {
  if (env.PASTA_BUCKET) {
    try {
      const obj = await env.PASTA_BUCKET.get(key);
      if (!obj) return null;
      const httpMetadata = { contentType: obj.httpMetadata?.contentType };
      return { body: obj.body, httpMetadata };
    } catch {
    }
  }
  if (env.PASTA_KV) {
    const b64 = await env.PASTA_KV.get(key, "arrayBuffer");
    if (!b64) return null;
    return {
      body: new ReadableStream({
        start(controller) {
          controller.enqueue(new Uint8Array(b64));
          controller.close();
        }
      }),
      httpMetadata: { contentType: "image/jpeg" }
    };
  }
  return null;
}
async function storagePutBytes(env, key, bytes, contentType) {
  if (env.PASTA_BUCKET) {
    try {
      await env.PASTA_BUCKET.put(key, bytes, {
        httpMetadata: { contentType }
      });
      return;
    } catch {
    }
  }
  if (env.PASTA_KV) await env.PASTA_KV.put(key, bytes);
}

// src/seed-catalog.json
var seed_catalog_default = {
  recipes: [
    {
      id: "pasta_carbonara",
      slug: "carbonara",
      name: "Spaghetti alla Carbonara",
      nameKo: "\uCE74\uB974\uBCF4\uB098\uB77C",
      region: "Lazio, Italy",
      history: "Roman trattoria classic built from guanciale, pecorino, and eggs\u2014no cream in the traditional line.",
      socialContext: "Weeknight comfort in Rome; debate over pancetta vs guanciale is practically a sport.",
      heroImage: "https://images.unsplash.com/photo-1612874741757-456c792f42b0?w=1200&q=80",
      youtubeVideoId: "8oV6wj9gQ0A",
      ingredients: [
        {
          id: "i1",
          name: "Spaghetti",
          nameKo: "\uC2A4\uD30C\uAC8C\uD2F0",
          amount: "400g"
        },
        {
          id: "i2",
          name: "Guanciale",
          nameKo: "\uAD00\uCE58\uC54C\uB808",
          amount: "150g"
        },
        {
          id: "i3",
          name: "Pecorino Romano",
          nameKo: "\uD398\uCF54\uB9AC\uB178",
          amount: "100g"
        },
        {
          id: "i4",
          name: "Eggs",
          nameKo: "\uB2EC\uAC40",
          amount: "4"
        },
        {
          id: "i5",
          name: "Black pepper",
          nameKo: "\uD6C4\uCD94",
          amount: "to taste"
        }
      ],
      steps: [
        {
          order: 1,
          title: "Render guanciale",
          titleKo: "\uAD00\uCE58\uC54C\uB808 \uBCF6\uAE30",
          body: "Cut guanciale into strips. Render in a cold pan over medium heat until crisp.",
          imageUrl: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800&q=80"
        },
        {
          order: 2,
          title: "Cook pasta",
          titleKo: "\uBA74 \uC0B6\uAE30",
          body: "Boil spaghetti in salted water until al dente. Reserve a cup of pasta water.",
          imageUrl: "https://images.unsplash.com/photo-1621996346565-e3dbc646d31a?w=800&q=80"
        },
        {
          order: 3,
          title: "Emulsify sauce",
          titleKo: "\uC18C\uC2A4 \uB9CC\uB4E4\uAE30",
          body: "Off heat, toss pasta with guanciale fat, beaten eggs, pecorino, and pepper. Add pasta water to silk.",
          imageUrl: "https://images.unsplash.com/photo-1612874741757-456c792f42b0?w=800&q=80"
        }
      ]
    },
    {
      id: "pasta_cacio_pepe",
      slug: "cacio-e-pepe",
      name: "Cacio e Pepe",
      nameKo: "\uCE74\uCD08 \uC5D0 \uD398\uD398",
      region: "Rome, Italy",
      history: "Shepherd\u2019s pasta: pecorino and pepper emulsified with starchy pasta water.",
      socialContext: "A test of technique\u2014Roman cooks judge you by the creaminess without cream.",
      heroImage: "https://images.unsplash.com/photo-1563379926898-05f4575a58d8?w=1200&q=80",
      youtubeVideoId: "v9vqyXmAu0k",
      ingredients: [
        {
          id: "i1",
          name: "Tonnarelli",
          nameKo: "\uD1B5\uB098\uB810\uB9AC",
          amount: "400g"
        },
        {
          id: "i2",
          name: "Pecorino Romano",
          nameKo: "\uD398\uCF54\uB9AC\uB178",
          amount: "200g"
        },
        {
          id: "i3",
          name: "Black pepper",
          nameKo: "\uD6C4\uCD94",
          amount: "2 tbsp"
        }
      ],
      steps: [
        {
          order: 1,
          title: "Toast pepper",
          titleKo: "\uD6C4\uCD94 \uD1A0\uC2A4\uD2B8",
          body: "Toast coarsely ground pepper in a dry pan until fragrant."
        },
        {
          order: 2,
          title: "Melt cheese",
          titleKo: "\uCE58\uC988 \uB179\uC774\uAE30",
          body: "Grate pecorino finely. Loosen with small splashes of hot pasta water into a paste."
        },
        {
          order: 3,
          title: "Finish",
          titleKo: "\uB9C8\uBB34\uB9AC",
          body: "Toss drained pasta vigorously with cheese paste and pepper, adding water to form a glossy coat."
        }
      ]
    },
    {
      id: "pasta_amatriciana",
      slug: "amatriciana",
      name: "Bucatini all'Amatriciana",
      nameKo: "\uC544\uB9C8\uD2B8\uB9AC\uCE58\uC544\uB098",
      region: "Amatrice, Lazio",
      history: "Tomato entered the recipe in the 18th century; guanciale and pecorino stayed.",
      socialContext: "Comfort food across Italy; strict Amatriciana forbids onion and garlic.",
      heroImage: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&q=80",
      youtubeVideoId: "3AAdKl1UYZs",
      ingredients: [
        {
          id: "i1",
          name: "Bucatini",
          nameKo: "\uBD80\uCE74\uD2F0\uB2C8",
          amount: "400g"
        },
        {
          id: "i2",
          name: "Guanciale",
          nameKo: "\uAD00\uCE58\uC54C\uB808",
          amount: "150g"
        },
        {
          id: "i3",
          name: "San Marzano tomatoes",
          nameKo: "\uC0B0 \uB9C8\uB974\uC790\uB178 \uD1A0\uB9C8\uD1A0",
          amount: "400g"
        },
        {
          id: "i4",
          name: "Pecorino",
          nameKo: "\uD398\uCF54\uB9AC\uB178",
          amount: "80g"
        },
        {
          id: "i5",
          name: "Chili flake",
          nameKo: "\uACE0\uCDA7\uAC00\uB8E8",
          amount: "pinch"
        }
      ],
      steps: [
        {
          order: 1,
          title: "Build base",
          body: "Render guanciale; add tomatoes and simmer 15 minutes."
        },
        {
          order: 2,
          title: "Cook pasta",
          body: "Boil bucatini until al dente."
        },
        {
          order: 3,
          title: "Combine",
          body: "Toss pasta in sauce; finish with pecorino."
        }
      ]
    },
    {
      id: "pasta_pesto",
      slug: "pesto-genovese",
      name: "Trofie al Pesto",
      nameKo: "\uD398\uC2A4\uD1A0 \uD2B8\uB85C\uD53C\uC5D0",
      region: "Liguria, Italy",
      history: "Genoese basil pesto with mortar-ground pine nuts and Parmigiano-Reggiano.",
      socialContext: "Summer ligurian coast staple; potatoes and beans often join the bowl.",
      heroImage: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=1200&q=80",
      youtubeVideoId: "xOpz0DiM7Hk",
      ingredients: [
        {
          id: "i1",
          name: "Trofie",
          nameKo: "\uD2B8\uB85C\uD53C\uC5D0",
          amount: "400g"
        },
        {
          id: "i2",
          name: "Basil",
          nameKo: "\uBC14\uC9C8",
          amount: "2 cups"
        },
        {
          id: "i3",
          name: "Pine nuts",
          nameKo: "\uC7A3",
          amount: "50g"
        },
        {
          id: "i4",
          name: "Parmesan",
          nameKo: "\uD30C\uB9C8\uC0B0",
          amount: "60g"
        },
        {
          id: "i5",
          name: "Olive oil",
          nameKo: "\uC62C\uB9AC\uBE0C \uC624\uC77C",
          amount: "100ml"
        }
      ],
      steps: [
        {
          order: 1,
          title: "Make pesto",
          body: "Blend basil, nuts, cheese, oil until vivid green."
        },
        {
          order: 2,
          title: "Cook trofie",
          body: "Boil until tender; save water."
        },
        {
          order: 3,
          title: "Dress",
          body: "Thin pesto with pasta water and toss."
        }
      ]
    },
    {
      id: "pasta_arrabbiata",
      slug: "penne-arrabbiata",
      name: "Penne all'Arrabbiata",
      nameKo: "\uC544\uB77C\uBE44\uC544\uD0C0",
      region: "Rome, Italy",
      history: "Angry chili-garlic tomato sauce\u2014quick Roman midnight pasta.",
      socialContext: "Student apartments and late kitchens; heat level is personal.",
      heroImage: "https://images.unsplash.com/photo-1525755662778-989d02616e84?w=1200&q=80",
      youtubeVideoId: "1IsA7LLQiHU",
      ingredients: [
        {
          id: "i1",
          name: "Penne",
          nameKo: "\uD39C\uB124",
          amount: "400g"
        },
        {
          id: "i2",
          name: "Crushed tomatoes",
          nameKo: "\uD1A0\uB9C8\uD1A0",
          amount: "400g"
        },
        {
          id: "i3",
          name: "Garlic",
          nameKo: "\uB9C8\uB298",
          amount: "4 cloves"
        },
        {
          id: "i4",
          name: "Red chili",
          nameKo: "\uACE0\uCD94",
          amount: "2"
        },
        {
          id: "i5",
          name: "Parsley",
          nameKo: "\uD30C\uC2AC\uB9AC",
          amount: "handful"
        }
      ],
      steps: [
        {
          order: 1,
          title: "Saut\xE9 aromatics",
          body: "Garlic and chili in olive oil until golden."
        },
        {
          order: 2,
          title: "Simmer sauce",
          body: "Add tomatoes; cook 12 minutes."
        },
        {
          order: 3,
          title: "Toss",
          body: "Combine with penne and parsley."
        }
      ]
    }
  ],
  version: 1
};

// src/index.ts
var CATALOG_KEY = "catalog/recipes.json";
function corsHeaders(origin, env) {
  const allowed = env.CORS_ORIGIN ?? "*";
  const o = allowed === "*" ? origin ?? "*" : allowed;
  return {
    "Access-Control-Allow-Origin": o,
    "Access-Control-Allow-Methods": "GET,PUT,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Pasta-User-Id",
    "Access-Control-Allow-Credentials": "true"
  };
}
function json(data, init = {}, origin, env) {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  Object.entries(corsHeaders(origin, env)).forEach(([k, v]) => headers.set(k, v));
  return new Response(JSON.stringify(data), { ...init, headers });
}
async function resolveUser(request, env) {
  const session = await openSession(getSessionToken(request), env);
  if (session) return { userId: session.userId, user: session, mode: "google" };
  const header = request.headers.get("X-Pasta-User-Id");
  if (header && /^[a-zA-Z0-9_-]{8,64}$/.test(header)) {
    return { userId: header, user: null, mode: "anonymous" };
  }
  const legacy = request.headers.get("Cookie")?.match(/pasta_uid=([^;]+)/)?.[1];
  if (legacy && /^[a-zA-Z0-9_-]{8,64}$/.test(legacy)) {
    return { userId: legacy, user: null, mode: "anonymous" };
  }
  return { userId: "", user: null, mode: "none" };
}
function userStateKey(userId) {
  return `users/${userId}/state.json`;
}
async function readCatalog(env) {
  const raw = await storageGetText(env, CATALOG_KEY);
  if (raw) return JSON.parse(raw);
  await storagePutText(env, CATALOG_KEY, JSON.stringify(seed_catalog_default));
  return seed_catalog_default;
}
async function readUserState(env, userId) {
  const raw = await storageGetText(env, userStateKey(userId));
  if (!raw) return null;
  return JSON.parse(raw);
}
function defaultState(catalogRecipes) {
  return {
    pantry: [],
    codex: [],
    sessions: [],
    recipes: catalogRecipes,
    cooksCompleted: 0,
    lastPastaIndex: -1
  };
}
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin, env) });
    }
    try {
      if (url.pathname === "/api/v1/health") {
        return json({ ok: true, service: "pasta-everyday-api" }, {}, origin, env);
      }
      if (url.pathname === "/api/v1/auth/google" && request.method === "GET") {
        return startGoogleOAuth(request, env);
      }
      if (url.pathname === "/api/v1/auth/google/callback" && request.method === "GET") {
        return handleGoogleCallback(request, env);
      }
      if (url.pathname === "/api/v1/auth/me" && request.method === "GET") {
        const session = await openSession(getSessionToken(request), env);
        if (!session) {
          return json({ authenticated: false, user: null }, {}, origin, env);
        }
        return json({ authenticated: true, user: session }, {}, origin, env);
      }
      if (url.pathname === "/api/v1/auth/logout" && request.method === "POST") {
        const headers = new Headers(corsHeaders(origin, env));
        headers.append("Set-Cookie", clearSessionCookie(env, request));
        return json({ ok: true }, { headers }, origin, env);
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
      if (url.pathname === "/api/v1/catalog" && request.method === "GET") {
        const catalog = await readCatalog(env);
        return json({ recipes: catalog.recipes ?? catalog }, {}, origin, env);
      }
      const catalogMatch = url.pathname.match(/^\/api\/v1\/catalog\/([^/]+)$/);
      if (catalogMatch && request.method === "GET") {
        const id = catalogMatch[1];
        const catalog = await readCatalog(env);
        const recipe = catalog.recipes?.find((r) => r.id === id || r.slug === id);
        if (!recipe) return json({ error: "Not found" }, { status: 404 }, origin, env);
        return json({ recipe }, {}, origin, env);
      }
      const auth = await resolveUser(request, env);
      if (url.pathname === "/api/v1/me/state") {
        if (!auth.userId) {
          return json({ error: "Sign in required" }, { status: 401 }, origin, env);
        }
        if (auth.mode === "anonymous") {
          return json(
            { error: "Google sign-in required for cloud sync" },
            { status: 403 },
            origin,
            env
          );
        }
        if (request.method === "GET") {
          const catalog = await readCatalog(env);
          const state = await readUserState(env, auth.userId) ?? defaultState(catalog.recipes);
          return json({ state }, {}, origin, env);
        }
        if (request.method === "PUT") {
          const body = await request.json();
          await storagePutText(env, userStateKey(auth.userId), JSON.stringify(body.state));
          if (auth.user) {
            await storagePutText(
              env,
              `users/${auth.userId}/profile.json`,
              JSON.stringify(auth.user)
            );
          }
          return json({ ok: true }, {}, origin, env);
        }
      }
      if (url.pathname === "/api/v1/variants" && request.method === "POST") {
        if (!auth.userId || auth.mode !== "google") {
          return json({ error: "Sign in required" }, { status: 401 }, origin, env);
        }
        const body = await request.json();
        const key = `users/${auth.userId}/variants/${body.variant.id}.json`;
        await storagePutText(env, key, JSON.stringify(body));
        return json({ ok: true, key }, {}, origin, env);
      }
      if (url.pathname === "/api/v1/recipes/ingest" && request.method === "POST") {
        return json(
          {
            ok: true,
            status: "stub",
            message: "Use Worker cron or manual upload to catalog/recipes.json"
          },
          {},
          origin,
          env
        );
      }
      if (url.pathname === "/api/v1/photos" && request.method === "POST") {
        if (!auth.userId || auth.mode !== "google") {
          return json({ error: "Sign in required" }, { status: 401 }, origin, env);
        }
        const form = await request.formData();
        const file = form.get("file");
        const sessionId = String(form.get("sessionId") ?? "unknown");
        if (!(file instanceof File)) {
          return json({ error: "file required" }, { status: 400 }, origin, env);
        }
        const ext = file.type.includes("png") ? "png" : "jpg";
        const key = `photos/${auth.userId}/${sessionId}-${Date.now()}.${ext}`;
        await storagePutBytes(
          env,
          key,
          await file.arrayBuffer(),
          file.type || "image/jpeg"
        );
        const photoUrl = `${url.origin}/api/v1/photos/${encodeURIComponent(key)}`;
        return json({ ok: true, key, photoUrl }, {}, origin, env);
      }
      const photoMatch = url.pathname.match(/^\/api\/v1\/photos\/(.+)$/);
      if (photoMatch && request.method === "GET") {
        const key = decodeURIComponent(photoMatch[1]);
        if (!key.startsWith("photos/")) {
          return json({ error: "Forbidden" }, { status: 403 }, origin, env);
        }
        const obj = await storageGetBytes(env, key);
        if (!obj) return json({ error: "Not found" }, { status: 404 }, origin, env);
        const headers = new Headers(corsHeaders(origin, env));
        if (obj.httpMetadata?.contentType) {
          headers.set("Content-Type", obj.httpMetadata.contentType);
        }
        headers.set("Cache-Control", "public, max-age=86400");
        return new Response(obj.body, { headers });
      }
      return json({ error: "Not found" }, { status: 404 }, origin, env);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Unknown error";
      return json({ error: message }, { status: 500 }, origin, env);
    }
  }
};
export {
  index_default as default
};
