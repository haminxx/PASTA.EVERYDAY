import { getUserId } from "@/lib/user-id";

export function getApiBase(): string {
  const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  return base ?? "";
}

export function isApiConfigured(): boolean {
  return Boolean(getApiBase());
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const base = getApiBase();
  if (!base) throw new Error("NEXT_PUBLIC_API_URL is not set");

  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  const userId = typeof window !== "undefined" ? getUserId() : "";
  if (userId) headers.set("X-Pasta-User-Id", userId);

  return fetch(`${base}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });
}