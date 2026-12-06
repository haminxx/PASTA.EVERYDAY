"use client";

import { DEFAULT_PANTRY, SEED_RECIPES } from "@/data/seed-recipes";
import type { CodexEntry, CookSession, LocalAppState, PastaRecipe } from "@/lib/types";
import { randomId } from "@/lib/utils";

const STORAGE_KEY = "pasta-everyday-state-v1";

function defaultState(): LocalAppState {
  return {
    pantry: DEFAULT_PANTRY.map((p) => ({ ...p, checked: true })),
    codex: [],
    sessions: [],
    recipes: [...SEED_RECIPES],
    cooksCompleted: 0,
    lastPastaIndex: -1,
  };
}

export function loadLocalState(): LocalAppState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as LocalAppState;
    if (!parsed.recipes?.length) parsed.recipes = [...SEED_RECIPES];
    return { ...defaultState(), ...parsed };
  } catch {
    return defaultState();
  }
}

export function saveLocalState(state: LocalAppState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function pickTodaysPasta(state: LocalAppState): PastaRecipe {
  const canonical = state.recipes.filter((r) => !r.isVariant);
  const nextIndex = (state.lastPastaIndex + 1) % canonical.length;
  return canonical[nextIndex] ?? canonical[0];
}

export function createSession(recipeId: string): CookSession {
  return {
    id: randomId("session"),
    recipeId,
    createdAt: new Date().toISOString(),
    status: "story",
    missingIngredients: [],
    substitutes: {},
  };
}

export function unlockCodex(
  state: LocalAppState,
  recipeId: string,
  photoUrl?: string
): LocalAppState {
  if (state.codex.some((c) => c.recipeId === recipeId)) return state;
  const entry: CodexEntry = {
    recipeId,
    unlockedAt: new Date().toISOString(),
    photoUrl,
  };
  return {
    ...state,
    codex: [...state.codex, entry],
    cooksCompleted: state.cooksCompleted + 1,
  };
}

export function createVariantRecipe(
  parent: PastaRecipe,
  missing: string[],
  substitutes: Record<string, string>
): PastaRecipe {
  const subSummary = Object.entries(substitutes)
    .map(([k, v]) => `${k} → ${v}`)
    .join(", ");
  return {
    ...parent,
    id: randomId("variant"),
    slug: `${parent.slug}-variant`,
    name: `${parent.name} (Your Way)`,
    nameKo: parent.nameKo ? `${parent.nameKo} (나만의 버전)` : undefined,
    parentId: parent.id,
    isVariant: true,
    substituteNotes: subSummary || missing.join(", "),
    history: `A personal variant of ${parent.name}. You adapted: ${subSummary || "pantry substitutions"}.`,
    socialContext:
      "Home-kitchen improvisation—every family has a version that becomes legend.",
  };
}