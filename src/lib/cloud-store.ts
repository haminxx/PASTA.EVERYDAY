"use client";

import { apiFetch, isApiConfigured } from "@/lib/api-client";
import { loadLocalState, saveLocalState } from "@/lib/local-store";
import type { LocalAppState } from "@/lib/types";
import { ensureApiUser } from "@/lib/user-id";

export async function pullRemoteState(): Promise<LocalAppState | null> {
  if (!isApiConfigured()) return null;
  await ensureApiUser();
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
  if (!isApiConfigured()) return;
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
  if (!isApiConfigured()) return null;
  await ensureApiUser();
  const form = new FormData();
  form.append("file", file);
  form.append("sessionId", sessionId);
  const res = await apiFetch("/api/v1/photos", { method: "POST", body: form });
  if (!res.ok) return null;
  const data = (await res.json()) as { photoUrl?: string };
  return data.photoUrl ?? null;
}