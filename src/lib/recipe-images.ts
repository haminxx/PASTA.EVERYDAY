import type { PastaRecipe } from "@/lib/types";

export const FALLBACK_HERO =
  "https://images.unsplash.com/photo-1621996346565-e3dbc646d31a?w=1200&q=80&auto=format";

const INGREDIENT_PHOTOS: Record<string, string> = {
  cheese: "photo-1486297678162-eb2a19b0a32d",
  pecorino: "photo-1486297678162-eb2a19b0a32d",
  parmesan: "photo-1486297678162-eb2a19b0a32d",
  pepper: "photo-1596040033229-a9821ebd058d",
  tomato: "photo-1546094096-0df4bcaaa337",
  basil: "photo-1618375569909-3c8616cf7733",
  egg: "photo-1582722872445-44dc5f7e3c8f",
  garlic: "photo-1556801712-76c8eb07bbc9",
  olive: "photo-1474979266404-7eaacbcd87c5",
  mushroom: "photo-1504674900247-0877df9cc836",
  clam: "photo-1563379091339-031b2629d8a1",
  tuna: "photo-1519708226-073dd34d2904",
  pistachio: "photo-1599599810769-bcde5a160d32",
  eggplant: "photo-1615367423057-4b455c1b1b7a",
  zucchini: "photo-1592353540886-b0c7bb30c29e",
};

export function unsplashUrl(photoId: string, width = 1200) {
  return `https://images.unsplash.com/${photoId}?w=${width}&q=80&auto=format`;
}

export function recipeHeroImage(recipe: Pick<PastaRecipe, "heroImage">): string {
  const url = recipe.heroImage?.trim();
  if (!url || url.includes("source.unsplash.com")) return FALLBACK_HERO;
  return url;
}

export function ingredientThumbnail(name: string, recipeHero: string): string {
  const key = name.toLowerCase();
  for (const [needle, photo] of Object.entries(INGREDIENT_PHOTOS)) {
    if (key.includes(needle)) return unsplashUrl(photo, 400);
  }
  return recipeHeroImage({ heroImage: recipeHero });
}

export function normalizeYoutubeId(id: string | undefined | null): string | null {
  if (!id) return null;
  const trimmed = id.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const watch = trimmed.match(/(?:v=|\/embed\/|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return watch?.[1] ?? null;
}