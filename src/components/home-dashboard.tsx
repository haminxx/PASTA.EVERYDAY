"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CorbelSalesDashboard } from "@/components/ui/corbel-sales-dashboard";
import { SEED_RECIPES } from "@/data/seed-recipes";
import { pullRemoteState } from "@/lib/cloud-store";
import { loadLocalState, saveLocalState } from "@/lib/local-store";

export function HomeDashboard() {
  const router = useRouter();
  const [state, setState] = useState(loadLocalState);

  useEffect(() => {
    pullRemoteState().then((remote) => {
      if (remote) setState(remote);
    });
  }, []);

  useEffect(() => {
    saveLocalState(state);
  }, [state]);

  const canonical = useMemo(
    () => (state.recipes.length ? state.recipes : SEED_RECIPES).filter((r) => !r.isVariant),
    [state.recipes]
  );

  const stats = useMemo(() => {
    const pantryChecked = state.pantry.filter((p) => p.checked).length;
    return {
      codexUnlocked: state.codex.length,
      codexTotal: canonical.length,
      cooksCompleted: state.cooksCompleted,
      pantryReady: pantryChecked,
      pantryTotal: state.pantry.length,
      streakDays: Math.min(7, state.cooksCompleted),
    };
  }, [state, canonical.length]);

  const codexRows = useMemo(
    () =>
      canonical.map((r) => ({
        id: r.id,
        name: r.name,
        nameKo: r.nameKo,
        region: r.region,
        unlocked: state.codex.some((c) => c.recipeId === r.id),
      })),
    [canonical, state.codex]
  );

  const shoppingPreview = useMemo(
    () => state.pantry.filter((p) => !p.checked).map((p) => p.name).slice(0, 5),
    [state.pantry]
  );

  const startToday = useCallback(() => {
    router.push("/cook/start?today=1");
  }, [router]);

  return (
    <CorbelSalesDashboard
      stats={stats}
      codexRows={codexRows}
      shoppingPreview={shoppingPreview}
      onStartToday={startToday}
      activeNav="home"
    />
  );
}