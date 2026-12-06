export type LocalAppState = {
  pantry: { id: string; name: string; checked: boolean }[];
  codex: { recipeId: string; unlockedAt: string; photoUrl?: string }[];
  sessions: {
    id: string;
    recipeId: string;
    createdAt: string;
    status: string;
    missingIngredients: string[];
    substitutes: Record<string, string>;
  }[];
  recipes: unknown[];
  cooksCompleted: number;
  lastPastaIndex: number;
};

export type Env = {
  PASTA_BUCKET?: R2Bucket;
  PASTA_KV?: KVNamespace;
  CORS_ORIGIN?: string;
  COOKIE_SECURE?: string;
  SESSION_SECRET?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  FRONTEND_URL?: string;
  OAUTH_REDIRECT_URI?: string;
};