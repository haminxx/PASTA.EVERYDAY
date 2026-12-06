import type { LookbookSheet } from "@/components/ui/frosted-folder-lookbook";
import type { PastaRecipe } from "@/lib/types";

export function buildLookbookSheetsFromRecipe(recipe: PastaRecipe): LookbookSheet[] {
  const sheets: LookbookSheet[] = [
    {
      id: `${recipe.id}-hero`,
      title: recipe.name,
      subtitle: recipe.region,
      imageUrl: recipe.heroImage,
      body: recipe.history,
    },
  ];

  recipe.steps.forEach((step) => {
    sheets.push({
      id: `${recipe.id}-step-${step.order}`,
      title: `Step ${step.order}: ${step.title}`,
      subtitle: step.titleKo,
      imageUrl: step.imageUrl ?? recipe.heroImage,
      body: step.body,
    });
  });

  sheets.push({
    id: `${recipe.id}-ingredients`,
    title: "Ingredient checklist",
    subtitle: `${recipe.ingredients.length} items`,
    imageUrl: recipe.heroImage,
    checklist: recipe.ingredients.map(
      (ing) => `${ing.name}${ing.amount ? ` (${ing.amount})` : ""}`
    ),
  });

  return sheets;
}