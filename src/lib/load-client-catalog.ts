import { SEED_RECIPES } from "@/data/seed-recipes";
import { apiFetch, isApiConfigured } from "@/lib/api-client";
import type { PastaRecipe } from "@/lib/types";

/**
 * Loads canonical recipe catalog: API when configured, else bundled seed.
 * Does not read localStorage (user pantry/codex is separate).
 */
export async function loadClientCatalog(): Promise<PastaRecipe[]> {
  if (!isApiConfigured()) {
    return [...SEED_RECIPES];
  }
  try {
    const res = await apiFetch("/api/v1/catalog");
    if (!res.ok) throw new Error(`catalog ${res.status}`);
    const data = (await res.json()) as { recipes?: PastaRecipe[] };
    const list = data.recipes?.filter((r) => !r.isVariant);
    if (list?.length) return list;
  } catch {
    /* fall through */
  }
  return [...SEED_RECIPES];
}