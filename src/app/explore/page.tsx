"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { WarpCarousel } from "@/components/ui/warp-carousel";
import { SEED_RECIPES } from "@/data/seed-recipes";
import { useAppState } from "@/hooks/use-app-state";
import { buildWarpCardsFromRecipes } from "@/lib/warp-pasta-cards";

export default function ExplorePage() {
  const { state } = useAppState();
  const canonical = useMemo(
    () =>
      (state.recipes.length ? state.recipes : SEED_RECIPES).filter(
        (r) => !r.isVariant
      ),
    [state.recipes]
  );
  const cards = useMemo(() => buildWarpCardsFromRecipes(canonical), [canonical]);

  return (
    <div className="min-h-screen bg-[#12100e] px-4 pt-8 text-[#f0ebe3] md:px-8">
      <header className="mx-auto max-w-3xl pb-6">
        <h1 className="text-2xl font-semibold text-[#f5efe6]">Explore pasta</h1>
        <p className="text-sm text-[#9a8f82]">
          Full catalog via warp carousel · {canonical.length} dishes
        </p>
      </header>
      <div className="mx-auto max-w-3xl space-y-6 pb-8">
        <WarpCarousel cards={cards} />
        <Button
          className="w-full bg-[#e8a87c] text-[#1a1410] hover:bg-[#f4d9c6]"
          asChild
        >
          <Link href="/cook/start">Open dedicated cook picker</Link>
        </Button>
      </div>
    </div>
  );
}