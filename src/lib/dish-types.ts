import type { PastaRecipe } from "@/lib/types";

export type DishIngredient = {
  name: string;
  amount?: string;
  imageUrl: string;
};

export type Dish = {
  id: string;
  title: string;
  subtitle: string;
  heroImage: string;
  region: string;
  history: string;
  socialContext: string;
  overview: string;
  rating: number;
  chefLabel: string;
  kitchenLabel: string;
  accent: string;
  accentSoft: string;
  ingredients: string[];
  ingredientDetails: DishIngredient[];
  youtubeVideoId: string;
  recipe: PastaRecipe;
};