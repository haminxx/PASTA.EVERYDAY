import type { PastaRecipe } from "@/lib/types";

/**
 * Daily dish rotation uses the calendar date in America/Los_Angeles.
 * Five canonical recipes are chosen deterministically per date (stable shuffle).
 */
export function getLosAngelesDateKey(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function fnv1a(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const DAILY_COUNT = 5;

export function pickDailyFive(
  recipes: PastaRecipe[],
  dateKey: string = getLosAngelesDateKey()
): PastaRecipe[] {
  const canonical = recipes.filter((r) => !r.isVariant);
  if (canonical.length <= DAILY_COUNT) return [...canonical];

  const ranked = canonical
    .map((recipe) => ({
      recipe,
      score: fnv1a(`${dateKey}:${recipe.id}`),
    }))
    .sort((a, b) => a.score - b.score);

  return ranked.slice(0, DAILY_COUNT).map((r) => r.recipe);
}