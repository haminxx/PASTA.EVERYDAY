"use client";

import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { WarpCarousel } from "@/components/ui/warp-carousel";
import { useAppState } from "@/hooks/use-app-state";
import { buildWarpCardsFromRecipes } from "@/lib/warp-pasta-cards";

export default function CodexPage() {
  const { state } = useAppState();
  const canonical = state.recipes.filter((r) => !r.isVariant);
  const warpCards = buildWarpCardsFromRecipes(canonical.slice(0, 12));

  return (
    <div className="min-h-screen bg-[#12100e] px-4 pt-8 text-[#f0ebe3] md:px-8">
      <header className="mx-auto max-w-4xl pb-6">
        <h1 className="text-2xl font-semibold text-[#f5efe6]">Pasta codex</h1>
        <p className="text-sm text-[#9a8f82]">
          {state.codex.length} / {canonical.length} unlocked
        </p>
      </header>

      {warpCards.length > 0 && (
        <section className="mx-auto mb-10 max-w-3xl">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-[#c4956a]">
            Browse · Warp carousel
          </p>
          <WarpCarousel cards={warpCards} />
        </section>
      )}

      <div className="mx-auto grid max-w-4xl gap-4 pb-8 md:grid-cols-2">
        {canonical.map((recipe) => {
          const entry = state.codex.find((c) => c.recipeId === recipe.id);
          const unlocked = Boolean(entry);
          return (
            <Card
              key={recipe.id}
              className={cnCard(unlocked)}
            >
              <CardContent className="p-0">
                <div className="relative h-40 w-full">
                  <Image
                    src={recipe.heroImage}
                    alt={recipe.name}
                    fill
                    className={`rounded-t-xl object-cover ${unlocked ? "" : "grayscale"}`}
                    unoptimized
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#f0ebe3]">{recipe.name}</p>
                      {recipe.nameKo ? (
                        <p className="text-xs text-[#8a7f72]">{recipe.nameKo}</p>
                      ) : null}
                      <p className="text-xs text-[#9a8f82]">{recipe.region}</p>
                    </div>
                    <Badge
                      variant={unlocked ? "success" : "muted"}
                      className={
                        unlocked
                          ? undefined
                          : "border-[#3d3530] bg-[#1a1612] text-[#9a8f82]"
                      }
                    >
                      {unlocked ? "Unlocked" : "Locked"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function cnCard(unlocked: boolean) {
  return unlocked
    ? "border-[#3d3530] bg-[#221e1a]/90"
    : "border-[#3d3530] bg-[#221e1a]/90 opacity-80";
}