import { getUserId } from "@/lib/user-id";

/** Browser: same-origin `/api/v1` via Next rewrite when proxy enabled. */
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
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;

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