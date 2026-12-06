import type { Env } from "./types";

export type SessionUser = {
  userId: string;
  sub: string;
  email: string;
  name: string;
  picture?: string;
};

const SESSION_COOKIE = "pasta_session";
const STATE_COOKIE = "oauth_state";

function base64UrlEncode(bytes: ArrayBuffer | Uint8Array): string {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (const b of u8) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(s: string): Uint8Array {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacKey(secret: string) {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function sealSession(user: SessionUser, env: Env, maxAgeSec = 60 * 60 * 24 * 30) {
  const secret = env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET not configured");

  const payload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + maxAgeSec,
  };
  const body = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await hmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return `${body}.${base64UrlEncode(sig)}`;
}

export async function openSession(
  token: string | undefined,
  env: Env
): Promise<SessionUser | null> {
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
    const json = new TextDecoder().decode(base64UrlDecode(body));
    const data = JSON.parse(json) as SessionUser & { exp?: number };
    if (data.exp && data.exp < Math.floor(Date.now() / 1000)) return null;
    return {
      userId: data.userId,
      sub: data.sub,
      email: data.email,
      name: data.name,
      picture: data.picture,
    };
  } catch {
    return null;
  }
}

export function getSessionToken(request: Request): string | undefined {
  return request.headers.get("Cookie")?.match(/pasta_session=([^;]+)/)?.[1];
}

export function cookieFlags(env: Env, request: Request): string {
  const secure = env.COOKIE_SECURE === "true" || request.url.startsWith("https:");
  return `Path=/; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function setSessionCookie(
  token: string,
  env: Env,
  request: Request,
  maxAge = 60 * 60 * 24 * 30
) {
  return `${SESSION_COOKIE}=${token}; ${cookieFlags(env, request)}; Max-Age=${maxAge}`;
}

export function clearSessionCookie(env: Env, request: Request) {
  return `${SESSION_COOKIE}=; ${cookieFlags(env, request)}; Max-Age=0`;
}

export function setOAuthStateCookie(state: string, env: Env, request: Request) {
  return `${STATE_COOKIE}=${state}; ${cookieFlags(env, request)}; Max-Age=600`;
}

export function getOAuthState(request: Request): string | undefined {
  return request.headers.get("Cookie")?.match(/oauth_state=([^;]+)/)?.[1];
}

export function clearOAuthStateCookie(env: Env, request: Request) {
  return `${STATE_COOKIE}=; ${cookieFlags(env, request)}; Max-Age=0`;
}

export function googleUserId(sub: string) {
  return `google_${sub}`;
}

export function redirectUri(request: Request, env: Env): string {
  if (env.OAUTH_REDIRECT_URI) return env.OAUTH_REDIRECT_URI;
  const url = new URL(request.url);
  return `${url.origin}/api/v1/auth/google/callback`;
}

export async function startGoogleOAuth(request: Request, env: Env): Promise<Response> {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return Response.json(
      {
        error: "Google OAuth not configured",
        hint: "Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET as Worker secrets",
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
    prompt: "select_account",
  });

  const headers = new Headers();
  headers.set("Location", `https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  headers.append("Set-Cookie", setOAuthStateCookie(state, env, request));

  return new Response(null, { status: 302, headers });
}

export async function handleGoogleCallback(
  request: Request,
  env: Env
): Promise<Response> {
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
    ) as { state?: string; returnTo?: string };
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
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    return Response.redirect(`${returnTo}?auth_error=token_exchange`, 302);
  }

  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  if (!tokenJson.access_token) {
    return Response.redirect(`${returnTo}?auth_error=no_token`, 302);
  }

  const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokenJson.access_token}` },
  });
  if (!userRes.ok) {
    return Response.redirect(`${returnTo}?auth_error=userinfo`, 302);
  }

  const profile = (await userRes.json()) as {
    sub: string;
    email?: string;
    name?: string;
    picture?: string;
  };

  const user: SessionUser = {
    userId: googleUserId(profile.sub),
    sub: profile.sub,
    email: profile.email ?? "",
    name: profile.name ?? profile.email ?? "Pasta cook",
    picture: profile.picture,
  };

  const sealed = await sealSession(user, env);
  const headers = new Headers();
  headers.append("Set-Cookie", setSessionCookie(sealed, env, request));
  headers.append("Set-Cookie", clearOAuthStateCookie(env, request));
  headers.set("Location", returnTo);

  return new Response(null, { status: 302, headers });
}