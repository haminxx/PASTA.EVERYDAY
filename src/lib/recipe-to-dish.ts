import type { Dish, DishIngredient } from "@/lib/dish-types";
import type { PastaRecipe } from "@/lib/types";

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

function ingredientImageUrl(name: string, recipeHero: string): string {
  const key = name.toLowerCase();
  const foodQuery = encodeURIComponent(name);
  if (key.includes("cheese") || key.includes("pecorino") || key.includes("parm")) {
    return "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400&q=80";
  }
  if (key.includes("pepper")) {
    return "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=80";
  }
  if (key.includes("tomato")) {
    return "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400&q=80";
  }
  if (key.includes("basil") || key.includes("herb")) {
    return "https://images.unsplash.com/photo-1618375569909-3c8616cf7733?w=400&q=80";
  }
  if (key.includes("egg")) {
    return "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&q=80";
  }
  if (key.includes("pasta") || key.includes("spaghetti") || key.includes("penne")) {
    return recipeHero;
  }
  return `https://source.unsplash.com/400x400/?${foodQuery},food`;
}

export function recipeToDish(recipe: PastaRecipe, index = 0): Dish {
  const { title, subtitle } = splitTitle(recipe.name);
  const palette = ACCENTS[index % ACCENTS.length];
  const ingredientDetails: DishIngredient[] = recipe.ingredients.map((ing) => ({
    name: ing.name,
    amount: ing.amount,
    imageUrl: ingredientImageUrl(ing.name, recipe.heroImage),
  }));

  const regionParts = recipe.region.split(",");
  const city = regionParts[0]?.trim() ?? recipe.region;

  return {
    id: recipe.id,
    title,
    subtitle,
    heroImage: recipe.heroImage,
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
    youtubeVideoId: recipe.youtubeVideoId,
    recipe,
  };
}

export function recipesToDishes(recipes: PastaRecipe[]): Dish[] {
  return recipes.map((r, i) => recipeToDish(r, i));
}