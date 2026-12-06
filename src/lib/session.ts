import type { LocalAppState, PastaRecipe } from "@/lib/types";

export function getSessionRecipe(
  state: LocalAppState,
  sessionId: string
): { session: LocalAppState["sessions"][0]; recipe: PastaRecipe } | null {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session) return null;
  const recipe = state.recipes.find((r) => r.id === session.recipeId);
  if (!recipe) return null;
  return { session, recipe };
}