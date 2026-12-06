export type Ingredient = {
  id: string;
  name: string;
  nameKo?: string;
  amount?: string;
};

export type CookStep = {
  order: number;
  title: string;
  titleKo?: string;
  body: string;
  imageUrl?: string;
};

export type PastaRecipe = {
  id: string;
  slug: string;
  name: string;
  nameKo?: string;
  region: string;
  history: string;
  socialContext: string;
  heroImage: string;
  youtubeVideoId: string;
  ingredients: Ingredient[];
  steps: CookStep[];
  parentId?: string;
  isVariant?: boolean;
  substituteNotes?: string;
};

export type PantryItem = {
  id: string;
  name: string;
  checked: boolean;
};

export type CodexEntry = {
  recipeId: string;
  unlockedAt: string;
  photoUrl?: string;
};

export type CookSession = {
  id: string;
  recipeId: string;
  createdAt: string;
  status: "story" | "ingredients" | "cooking" | "complete";
  missingIngredients: string[];
  substitutes: Record<string, string>;
};

export type LocalAppState = {
  pantry: PantryItem[];
  codex: CodexEntry[];
  sessions: CookSession[];
  recipes: PastaRecipe[];
  cooksCompleted: number;
  lastPastaIndex: number;
};