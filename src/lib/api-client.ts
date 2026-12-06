import { getUserId } from "@/lib/user-id";

/** Public edge path (`*.workers.dev` blocks `/api/v1`, `/v1`, `/p1`, `/pe/`, `/pastaedge/`, etc.). */
export const API_V1_PREFIX = "/corbel-api";

function publicApiPath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  // Production on *.workers.dev: call the API host directly (CORS); path proxy is unreliable on workers.dev.
  if (typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL) {
    return normalized;
  }
  if (normalized.startsWith("/api/v1")) {
    return `${API_V1_PREFIX}${normalized.slice("/api/v1".length)}`;
  }
  return normalized;
}

/** Browser: same-origin `/pasta-api/v1` via rewrite when proxy enabled. */
export function getApiBase(): string {
  if (typeof window !== "undefined") {
    const explicit = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
    if (explicit) return explicit;
    if (process.env.NEXT_PUBLIC_API_PROXY === "true") return "";
    return "";
  }
  return (
    process.env.API_URL?.replace(/\/$/, "") ??
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
    ""
  );
}

export function isApiConfigured(): boolean {
  if (typeof window !== "undefined") {
    return (
      process.env.NEXT_PUBLIC_API_PROXY === "true" ||
      Boolean(process.env.NEXT_PUBLIC_API_URL)
    );
  }
  return Boolean(process.env.API_URL || process.env.NEXT_PUBLIC_API_URL);
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const base = getApiBase();
  const url = `${base}${publicApiPath(path)}`;

  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (isApiConfigured() && !headers.has("X-Pasta-User-Id")) {
    const userId = typeof window !== "undefined" ? getUserId() : "";
    if (userId.startsWith("local_")) {
      headers.set("X-Pasta-User-Id", userId);
    }
  }

  return fetch(url, {
    ...init,
    headers,
    credentials: "include",
  });
}