import { SEED_RECIPES } from "@/data/seed-recipes";
import type { PastaRecipe } from "@/lib/types";

const API_BASE = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "";

export async function listRecipes(): Promise<PastaRecipe[]> {
  if (!API_BASE) return SEED_RECIPES;
  try {
    const res = await fetch(`${API_BASE.replace(/\/$/, "")}/api/v1/catalog`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return SEED_RECIPES;
    const data = (await res.json()) as { recipes: PastaRecipe[] };
    return data.recipes?.length ? data.recipes : SEED_RECIPES;
  } catch {
    return SEED_RECIPES;
  }
}

export async function getRecipeById(id: string): Promise<PastaRecipe | null> {
  if (!API_BASE) {
    return SEED_RECIPES.find((r) => r.id === id || r.slug === id) ?? null;
  }
  try {
    const res = await fetch(
      `${API_BASE.replace(/\/$/, "")}/api/v1/catalog/${encodeURIComponent(id)}`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) {
      return SEED_RECIPES.find((r) => r.id === id || r.slug === id) ?? null;
    }
    const data = (await res.json()) as { recipe: PastaRecipe };
    return data.recipe;
  } catch {
    return SEED_RECIPES.find((r) => r.id === id || r.slug === id) ?? null;
  }
}