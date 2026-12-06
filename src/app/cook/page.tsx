"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { CorbelSalesDashboard } from "@/components/ui/corbel-sales-dashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SEED_RECIPES } from "@/data/seed-recipes";
import { loadLocalState } from "@/lib/local-store";

export default function CookHubPage() {
  const router = useRouter();
  const state = loadLocalState();

  const canonical = useMemo(
    () => (state.recipes.length ? state.recipes : SEED_RECIPES).filter((r) => !r.isVariant),
    [state.recipes]
  );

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
        activeNav="cook"
        onStartToday={() => router.push("/cook/start?today=1")}
      />
      <div className="mx-auto max-w-4xl space-y-4 px-4 pb-12 md:px-8">
        <Button size="lg" className="w-full" onClick={() => router.push("/cook/start")}>
          Open warp carousel · 시작
        </Button>
        <Card>
          <CardHeader>
            <CardTitle>Catalog</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {canonical.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-lg border border-[#dde5d6] bg-white p-3"
              >
                <div>
                  <p className="font-medium">{r.name}</p>
                  <p className="text-xs text-[#6b7464]">{r.region}</p>
                </div>
                <Button
                  size="sm"
                  onClick={() => router.push(`/cook/start?recipe=${r.id}`)}
                >
                  Cook
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
        <Button variant="outline" asChild>
          <Link href="/">Back home</Link>
        </Button>
      </div>
    </div>
  );
}