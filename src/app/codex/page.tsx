"use client";

import Image from "next/image";
import Link from "next/link";
import { CorbelSalesDashboard } from "@/components/ui/corbel-sales-dashboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAppState } from "@/hooks/use-app-state";

export default function CodexPage() {
  const { state } = useAppState();
  const canonical = state.recipes.filter((r) => !r.isVariant);

  const stats = {
    codexUnlocked: state.codex.length,
    codexTotal: canonical.length,
    cooksCompleted: state.cooksCompleted,
    pantryReady: state.pantry.filter((p) => p.checked).length,
    pantryTotal: state.pantry.length,
    streakDays: Math.min(7, state.cooksCompleted),
  };

  return (
    <div className="min-h-screen bg-[#f4f6f1]">
      <CorbelSalesDashboard
        stats={stats}
        codexRows={canonical.map((r) => ({
          id: r.id,
          name: r.name,
          region: r.region,
          unlocked: state.codex.some((c) => c.recipeId === r.id),
        }))}
        shoppingPreview={[]}
        activeNav="codex"
      />
      <div className="mx-auto grid max-w-4xl gap-4 px-4 pb-12 md:grid-cols-2 md:px-8">
        {canonical.map((recipe) => {
          const entry = state.codex.find((c) => c.recipeId === recipe.id);
          const unlocked = Boolean(entry);
          return (
            <Card key={recipe.id} className={unlocked ? "" : "opacity-75"}>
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
                      <p className="font-semibold">{recipe.name}</p>
                      {recipe.nameKo && (
                        <p className="text-xs text-[#8a9484]">{recipe.nameKo}</p>
                      )}
                      <p className="text-xs text-[#6b7464]">{recipe.region}</p>
                    </div>
                    <Badge variant={unlocked ? "success" : "muted"}>
                      {unlocked ? "Unlocked" : "Locked"}
                    </Badge>
                  </div>
                  {entry?.photoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={entry.photoUrl}
                      alt="Your cook"
                      className="mt-3 h-24 w-full rounded-md object-cover"
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
        <Button variant="outline" className="md:col-span-2" asChild>
          <Link href="/">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}