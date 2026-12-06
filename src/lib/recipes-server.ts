import { SEED_RECIPES } from "@/data/seed-recipes";
import type { PastaRecipe } from "@/lib/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function listRecipes(): Promise<PastaRecipe[]> {
  const supabase = createSupabaseServerClient();
  if (!supabase) return SEED_RECIPES;

  const { data, error } = await supabase.from("recipes").select("*");
  if (error || !data?.length) return SEED_RECIPES;
  return data as PastaRecipe[];
}

export async function getRecipeById(id: string): Promise<PastaRecipe | null> {
  const supabase = createSupabaseServerClient();
  if (!supabase) {
    return SEED_RECIPES.find((r) => r.id === id || r.slug === id) ?? null;
  }

  const { data, error } = await supabase
    .from("recipes")
    .select("*")
    .eq("id", id)
  .maybeSingle();
  if (error || !data) {
    return SEED_RECIPES.find((r) => r.id === id || r.slug === id) ?? null;
  }
  return data as PastaRecipe;
}