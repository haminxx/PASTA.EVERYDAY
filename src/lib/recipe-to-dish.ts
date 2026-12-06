import type { Dish, DishIngredient } from "@/lib/dish-types";
import type { PastaRecipe } from "@/lib/types";
import {
  ingredientThumbnail,
  normalizeYoutubeId,
  recipeHeroImage,
} from "@/lib/recipe-images";

const ACCENTS: { accent: string; accentSoft: string }[] = [
  { accent: "#e8a87c", accentSoft: "#f4d9c622" },
  { accent: "#c4956a", accentSoft: "#c4956a22" },
  { accent: "#d4a574", accentSoft: "#d4a57422" },
  { accent: "#b8845a", accentSoft: "#b8845a22" },
  { accent: "#e6bc8a", accentSoft: "#e6bc8a22" },
];

function fnv1a(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function splitTitle(name: string): { title: string; subtitle: string } {
  const parts = name.trim().split(/\s+/);
  if (parts.length <= 2) return { title: name, subtitle: parts[1] ?? "Classic pasta" };
  const mid = Math.ceil(parts.length / 2);
  return {
    title: parts.slice(0, mid).join(" "),
    subtitle: parts.slice(mid).join(" "),
  };
}

function seededRating(recipeId: string): number {
  const h = fnv1a(recipeId);
  const min = 38;
  const max = 49;
  return (min + (h % (max - min + 1))) / 10;
}

export function recipeToDish(recipe: PastaRecipe, index = 0): Dish {
  const { title, subtitle } = splitTitle(recipe.name);
  const palette = ACCENTS[index % ACCENTS.length];
  const hero = recipeHeroImage(recipe);
  const ingredientDetails: DishIngredient[] = recipe.ingredients.map((ing) => ({
    name: ing.name,
    amount: ing.amount,
    imageUrl: ingredientThumbnail(ing.name, hero),
  }));

  const regionParts = recipe.region.split(",");
  const city = regionParts[0]?.trim() ?? recipe.region;
  const youtubeVideoId = normalizeYoutubeId(recipe.youtubeVideoId) ?? "";

  return {
    id: recipe.id,
    title,
    subtitle,
    heroImage: hero,
    region: recipe.region,
    history: recipe.history,
    socialContext: recipe.socialContext,
    overview: `${recipe.history} ${recipe.socialContext}`.trim(),
    rating: seededRating(recipe.id),
    chefLabel: "House pasta lead",
    kitchenLabel: `${city} kitchen`,
    accent: palette.accent,
    accentSoft: palette.accentSoft,
    ingredients: recipe.ingredients.map((i) => i.name),
    ingredientDetails,
    youtubeVideoId,
    recipe: { ...recipe, heroImage: hero, youtubeVideoId },
  };
}

export function recipesToDishes(recipes: PastaRecipe[]): Dish[] {
  return recipes.map((r, i) => recipeToDish(r, i));
}