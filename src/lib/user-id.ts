"use client";

const STORAGE_KEY = "pasta_uid";

/** Local anonymous id (demo / offline only — not used for R2 sync). */
export function getUserId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = `local_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
    localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}