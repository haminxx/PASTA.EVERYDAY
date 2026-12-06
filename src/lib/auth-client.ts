"use client";

import { apiFetch, isApiConfigured } from "@/lib/api-client";

export type AuthUser = {
  userId: string;
  sub: string;
  email: string;
  name: string;
  picture?: string;
};

export async function fetchAuthMe(): Promise<{
  authenticated: boolean;
  user: AuthUser | null;
}> {
  if (!isApiConfigured()) {
    return { authenticated: false, user: null };
  }
  try {
    const res = await apiFetch("/api/v1/auth/me");
    if (!res.ok) return { authenticated: false, user: null };
    return (await res.json()) as { authenticated: boolean; user: AuthUser | null };
  } catch {
    return { authenticated: false, user: null };
  }
}

export function startGoogleLogin(returnTo?: string) {
  const base =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
    (process.env.NEXT_PUBLIC_API_PROXY === "true" ? "" : "");
  if (!base && process.env.NEXT_PUBLIC_API_PROXY !== "true") {
    window.alert("Set NEXT_PUBLIC_API_PROXY or NEXT_PUBLIC_API_URL for Google sign-in.");
    return;
  }
  const returnUrl = returnTo ?? window.location.href;
  const path = `/api/v1/auth/google?returnTo=${encodeURIComponent(returnUrl)}`;
  window.location.href = `${base}${path}`;
}

export async function logout(): Promise<void> {
  if (!isApiConfigured()) return;
  await apiFetch("/api/v1/auth/logout", { method: "POST" });
  window.location.reload();
}