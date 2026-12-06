"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CookLayout } from "@/components/cook-layout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useAppState } from "@/hooks/use-app-state";
import { apiFetch, isApiConfigured } from "@/lib/api-client";
import { createVariantRecipe } from "@/lib/local-store";
import { getSessionRecipe } from "@/lib/session";
export default function IngredientsPage() {
  const params = useParams();
  const sessionId = String(params.sessionId);
  const router = useRouter();
  const { state, update } = useAppState();

  const data = useMemo(
    () => getSessionRecipe(state, sessionId),
    [state, sessionId]
  );

  const [haveMap, setHaveMap] = useState<Record<string, boolean>>(() => {
    if (!data) return {};
    return Object.fromEntries(data.recipe.ingredients.map((i) => [i.id, true]));
  });
  const [subs, setSubs] = useState<Record<string, string>>({});

  if (!data) {
    return (
      <CookLayout title="Session not found" step={2} totalSteps={4}>
        <Button onClick={() => router.push("/")}>Home</Button>
      </CookLayout>
    );
  }

  const { recipe } = data;
  const missing = recipe.ingredients.filter((i) => !haveMap[i.id]);

  const confirm = async () => {
    const substitutes: Record<string, string> = {};
    missing.forEach((ing) => {
      const sub = subs[ing.id]?.trim();
      if (sub) substitutes[ing.name] = sub;
    });

    let recipeId = recipe.id;
    let nextRecipes = state.recipes;

    if (missing.length > 0 && Object.keys(substitutes).length > 0 && !recipe.isVariant) {
      const variant = createVariantRecipe(recipe, missing.map((m) => m.name), substitutes);
      nextRecipes = [...state.recipes, variant];
      recipeId = variant.id;

      if (isApiConfigured()) {
        try {
          await apiFetch("/api/v1/variants", {
            method: "POST",
            body: JSON.stringify({
              parentId: recipe.id,
              variant,
              missingIngredients: missing.map((m) => m.name),
              substitutes,
            }),
          });
        } catch {
          /* offline ok */
        }
      }
    }

    update((prev) => ({
      ...prev,
      recipes: nextRecipes,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              recipeId,
              status: "cooking",
              missingIngredients: missing.map((m) => m.name),
              substitutes,
            }
          : s
      ),
    }));
    router.push(`/cook/${sessionId}/steps`);
  };

  return (
    <CookLayout title="Ingredients" step={2} totalSteps={4}>
      <p className="mb-4 text-sm text-[#6b7464]">
        Check what you have. Unchecked items can get a substitute — we&apos;ll save a{' '}
        <strong>variant pasta</strong> linked to the original.
      </p>
      <ul className="space-y-4">
        {recipe.ingredients.map((ing) => {
          const has = haveMap[ing.id] ?? true;
          return (
            <li
              key={ing.id}
              className="rounded-xl border border-[#dde5d6] bg-white p-4"
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  id={ing.id}
                  checked={has}
                  onCheckedChange={(v) =>
                    setHaveMap((m) => ({ ...m, [ing.id]: v === true }))
                  }
                />
                <label htmlFor={ing.id} className="flex-1 cursor-pointer">
                  <p className="font-medium">{ing.name}</p>
                  {ing.nameKo && (
                    <p className="text-xs text-[#8a9484]">{ing.nameKo}</p>
                  )}
                  {ing.amount && (
                    <p className="text-xs text-[#6b7464]">{ing.amount}</p>
                  )}
                </label>
              </div>
              {!has && (
                <Input
                  className="mt-3"
                  placeholder={`Substitute for ${ing.name}…`}
                  value={subs[ing.id] ?? ""}
                  onChange={(e) =>
                    setSubs((s) => ({ ...s, [ing.id]: e.target.value }))
                  }
                />
              )}
            </li>
          );
        })}
      </ul>
      {missing.length > 0 && (
        <p className="mt-4 text-xs text-[#6b7464]">
          Missing: {missing.map((m) => m.name).join(", ")}. Original canonical recipe stays
          uncooked until you finish without substitutions or cook the classic later.
        </p>
      )}
      <Button className="mt-6 w-full" size="lg" onClick={confirm}>
        Start cooking steps · 요리 시작
      </Button>
    </CookLayout>
  );
}