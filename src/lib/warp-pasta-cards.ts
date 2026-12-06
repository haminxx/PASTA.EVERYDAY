import { SEED_RECIPES } from "@/data/seed-recipes";
import type { PastaRecipe } from "@/lib/types";
import type { WarpCard } from "@/lib/warp-types";

const MESH_BY_SLUG: Record<string, string[]> = {
  carbonara: ["#c45c26", "#e8a87c", "#8b3a2a", "#f4d9c6"],
  "cacio-e-pepe": ["#d4a574", "#f5e6d3", "#a67c52", "#fff8f0"],
  amatriciana: ["#c0392b", "#e74c3c", "#922b21", "#fadbd8"],
  "pesto-genovese": ["#27ae60", "#82e0aa", "#1e8449", "#eafaf1"],
  "penne-arrabbiata": ["#e67e22", "#f39c12", "#d35400", "#fdebd0"],
};

const PREP_MINUTES: Record<string, number> = {
  carbonara: 25,
  "cacio-e-pepe": 20,
  amatriciana: 30,
  "pesto-genovese": 25,
  "penne-arrabbiata": 22,
};

export function recipeToWarpCard(recipe: PastaRecipe): WarpCard {
  const shape =
    recipe.ingredients.find((i) =>
      /spaghetti|penne|bucatini|trofie/i.test(i.name)
    )?.name ?? recipe.ingredients[0]?.name ?? "Pasta";
  const sauce =
    recipe.ingredients.find((i) =>
      /tomato|basil|guanciale|pepper|pecorino|egg/i.test(i.name)
    )?.name ?? recipe.ingredients[1]?.name ?? "Sauce";

  const title = recipe.nameKo
    ? `${recipe.name}\n${recipe.nameKo}`
    : recipe.name;

  return {
    id: recipe.id,
    title,
    value: String(PREP_MINUTES[recipe.slug] ?? 25),
    unit: "min",
    footer: `${recipe.region} · ${recipe.history.slice(0, 72)}…`,
    labels: [shape, sauce],
    mesh: MESH_BY_SLUG[recipe.slug] ?? ["#c45c26", "#e8a87c", "#8b3a2a", "#f4d9c6"],
  };
}

export function buildWarpCardsFromRecipes(recipes: PastaRecipe[]): WarpCard[] {
  return recipes.filter((r) => !r.isVariant).map(recipeToWarpCard);
}

export const WARP_CAROUSEL_CARDS = buildWarpCardsFromRecipes(SEED_RECIPES);

export function recipeForWarpCard(
  cardId: string,
  recipes: PastaRecipe[]
): PastaRecipe | undefined {
  return recipes.find((r) => r.id === cardId);
}