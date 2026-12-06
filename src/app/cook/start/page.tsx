"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CookStartStage } from "@/components/cook-start-stage";
import { SEED_RECIPES } from "@/data/seed-recipes";
import { loadClientCatalog } from "@/lib/load-client-catalog";
import type { PastaRecipe } from "@/lib/types";

export default function CookStartPage() {
  const params = useSearchParams();
  const today = params.get("today") === "1";
  const recipeId = params.get("recipe");

  const [recipes, setRecipes] = useState<PastaRecipe[]>(SEED_RECIPES);
  useEffect(() => {
    loadClientCatalog().then(setRecipes);
  }, []);

  return (
    <CookStartStage
      recipes={recipes}
      initialRecipeId={recipeId}
      todayMode={today}
    />
  );
}