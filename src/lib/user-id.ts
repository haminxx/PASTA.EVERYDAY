"use client";

const STORAGE_KEY = "pasta_uid";

export function getUserId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = `local_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
    localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}

export async function ensureApiUser(): Promise<string | null> {
  const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!base) return null;

  try {
    const res = await fetch(`${base}/api/v1/auth/session`, {
      method: "POST",
      credentials: "include",
    });
    if (res.ok) {
      const data = (await res.json()) as { userId?: string };
      if (data.userId) {
        localStorage.setItem(STORAGE_KEY, data.userId);
        return data.userId;
      }
    }
  } catch {
    /* offline */
  }
  return getUserId();
}