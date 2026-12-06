"use client";

import { apiFetch, isApiConfigured } from "@/lib/api-client";
import { fetchAuthMe } from "@/lib/auth-client";
import { loadLocalState, saveLocalState } from "@/lib/local-store";
import type { LocalAppState } from "@/lib/types";

async function isSignedIn(): Promise<boolean> {
  if (!isApiConfigured()) return false;
  const me = await fetchAuthMe();
  return me.authenticated;
}

export async function pullRemoteState(): Promise<LocalAppState | null> {
  if (!(await isSignedIn())) return null;
  try {
    const res = await apiFetch("/api/v1/me/state");
    if (!res.ok) return null;
    const data = (await res.json()) as { state: LocalAppState };
    const merged = { ...loadLocalState(), ...data.state };
    saveLocalState(merged);
    return merged;
  } catch {
    return null;
  }
}

export async function pushRemoteState(state: LocalAppState): Promise<void> {
  if (!(await isSignedIn())) return;
  try {
    await apiFetch("/api/v1/me/state", {
      method: "PUT",
      body: JSON.stringify({ state }),
    });
  } catch {
    /* keep local */
  }
}

export async function uploadCookPhoto(
  sessionId: string,
  file: File
): Promise<string | null> {
  if (!(await isSignedIn())) return null;
  const form = new FormData();
  form.append("file", file);
  form.append("sessionId", sessionId);
  const res = await apiFetch("/api/v1/photos", { method: "POST", body: form });
  if (!res.ok) return null;
  const data = (await res.json()) as { photoUrl?: string };
  return data.photoUrl ?? null;
}