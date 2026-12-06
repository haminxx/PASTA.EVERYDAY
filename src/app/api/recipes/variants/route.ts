import { NextResponse } from "next/server";
import type { PastaRecipe } from "@/lib/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    parentId: string;
    variant: PastaRecipe;
    missingIngredients: string[];
    substitutes: Record<string, string>;
  };

  const supabase = createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({
      ok: true,
      mode: "local",
      variant: body.variant,
    });
  }

  const { data, error } = await supabase
    .from("recipe_variants")
    .insert({
      parent_recipe_id: body.parentId,
      variant_payload: body.variant,
      missing_ingredients: body.missingIngredients,
      substitutes: body.substitutes,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ ok: true, mode: "fallback", variant: body.variant });
  }

  return NextResponse.json({ ok: true, mode: "supabase", data });
}