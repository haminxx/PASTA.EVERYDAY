"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { CookStartStage } from "@/components/cook-start-stage";
import { SEED_RECIPES } from "@/data/seed-recipes";
import { loadLocalState } from "@/lib/local-store";

export default function CookStartPage() {
  const params = useSearchParams();
  const today = params.get("today") === "1";
  const recipeId = params.get("recipe");

  const recipes = useMemo(() => {
    const state = loadLocalState();
    return state.recipes?.length ? state.recipes : SEED_RECIPES;
  }, []);

  return (
    <CookStartStage
      recipes={recipes}
      initialRecipeId={recipeId}
      todayMode={today}
    />
  );
}