import type { PastaRecipe } from "@/lib/types";
import catalog from "../../data/catalog.json";

export const SEED_RECIPES: PastaRecipe[] = catalog.recipes as PastaRecipe[];

export const DEFAULT_PANTRY: { id: string; name: string }[] = [
  { id: "pantry_oil", name: "Olive oil" },
  { id: "pantry_salt", name: "Sea salt" },
  { id: "pantry_pepper", name: "Black pepper" },
  { id: "pantry_garlic", name: "Garlic" },
  { id: "pantry_parm", name: "Parmesan" },
];