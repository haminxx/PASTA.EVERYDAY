"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, UtensilsCrossed } from "lucide-react";
import { useRouter } from "next/navigation";
import { DishOrbitCarousel } from "@/components/ui/dish-orbit-carousel";
import { FrostedFolderLookbook } from "@/components/ui/frosted-folder-lookbook";
import { YoutubePlayerModal } from "@/components/ui/youtube-player-modal";
import { Button } from "@/components/ui/button";
import { useAppChrome } from "@/contexts/app-chrome-context";
import { SEED_RECIPES } from "@/data/seed-recipes";
import { pickDailyFive, getLosAngelesDateKey } from "@/lib/daily-five";
import type { Dish } from "@/lib/dish-types";
import { loadClientCatalog } from "@/lib/load-client-catalog";
import { buildLookbookSheetsFromRecipe } from "@/lib/lookbook-from-recipe";
import {
  createSession,
  loadLocalState,
  saveLocalState,
} from "@/lib/local-store";
import { recipesToDishes } from "@/lib/recipe-to-dish";
import type { PastaRecipe } from "@/lib/types";

function HomeOrbitSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse space-y-6 px-4 py-6 md:px-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(280px,360px)]">
        <div className="mx-auto h-[300px] w-full max-w-md rounded-3xl bg-[#2a241f]/80" />
        <div className="h-[380px] rounded-2xl bg-[#2a241f]/60" />
      </div>
    </div>
  );
}

export function HomeOrbitView() {
  const router = useRouter();
  const { setImmersive } = useAppChrome();
  const [recipes, setRecipes] = useState<PastaRecipe[]>(SEED_RECIPES);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [orbitIndex, setOrbitIndex] = useState(0);
  const [videoOpen, setVideoOpen] = useState(false);
  const [videoDish, setVideoDish] = useState<Dish | null>(null);
  const [lookbookOpen, setLookbookOpen] = useState(false);
  const [cookRecipe, setCookRecipe] = useState<PastaRecipe | null>(null);

  useEffect(() => {
    let active = true;
    loadClientCatalog().then((list) => {
      if (active) {
        setRecipes(list);
        setCatalogLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const dateKey = useMemo(() => getLosAngelesDateKey(), []);
  const dailyRecipes = useMemo(
    () => pickDailyFive(recipes, dateKey),
    [recipes, dateKey]
  );
  const dishes = useMemo(() => recipesToDishes(dailyRecipes), [dailyRecipes]);

  const lookbookSheets = useMemo(
    () => (cookRecipe ? buildLookbookSheetsFromRecipe(cookRecipe) : []),
    [cookRecipe]
  );

  useEffect(() => {
    const immersive = lookbookOpen || videoOpen;
    setImmersive(immersive);
    return () => setImmersive(false);
  }, [lookbookOpen, videoOpen, setImmersive]);

  const openVideo = useCallback((dish: Dish) => {
    setVideoDish(dish);
    setVideoOpen(true);
  }, []);

  const openLookbook = useCallback((dish: Dish) => {
    setCookRecipe(dish.recipe);
    setLookbookOpen(true);
  }, []);

  const onContinueLookbook = useCallback(() => {
    if (!cookRecipe) return;
    const state = loadLocalState();
    const session = createSession(cookRecipe.id);
    saveLocalState({ ...state, sessions: [...state.sessions, session] });
    setLookbookOpen(false);
    router.push(`/cook/${session.id}/story`);
  }, [cookRecipe, router]);

  const exitImmersive = useCallback(() => {
    setLookbookOpen(false);
    setVideoOpen(false);
    setVideoDish(null);
    setCookRecipe(null);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#12100e] text-[#f0ebe3]">
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 50% -10%, #e8a87c18, transparent),
            radial-gradient(ellipse 60% 40% at 100% 50%, #c4956a12, transparent),
            radial-gradient(ellipse 50% 30% at 0% 80%, #8b5e3410, transparent),
            linear-gradient(180deg, #1a1612 0%, #12100e 45%, #0f0d0b 100%)
          `,
        }}
      />

      {(lookbookOpen || videoOpen) && (
        <div className="fixed left-0 right-0 top-0 z-[55] flex items-center gap-2 border-b border-[#3d3530]/80 bg-[#12100e]/90 px-4 py-3 backdrop-blur-md">
          <Button
            variant="ghost"
            size="sm"
            className="text-[#f0ebe3] hover:bg-white/10"
            onClick={exitImmersive}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to menu
          </Button>
        </div>
      )}

      <header className="relative z-10 px-4 pb-2 pt-6 md:px-8 md:pt-8">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#e8a87c] to-[#8b5e34] text-[#1a1410] shadow-lg">
            <UtensilsCrossed className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#f5efe6] md:text-3xl">
              Pasta Everyday
            </h1>
            <p className="text-sm text-[#c4b5a6]">
              {catalogLoading ? "Loading catalog…" : `${dishes.length} dishes for today`} · LA{" "}
              {dateKey}
            </p>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl pb-4">
        {catalogLoading ? (
          <HomeOrbitSkeleton />
        ) : (
          <DishOrbitCarousel
            dishes={dishes}
            activeIndex={orbitIndex}
            onIndexChange={setOrbitIndex}
            onPlayVideo={openVideo}
            onCook={openLookbook}
            className="px-4 py-4 md:px-8 md:py-6"
          />
        )}
      </main>

      <YoutubePlayerModal
        open={videoOpen}
        onOpenChange={setVideoOpen}
        videoId={videoDish?.youtubeVideoId ?? ""}
        title={videoDish?.recipe.name}
      />

      <FrostedFolderLookbook
        open={lookbookOpen}
        onOpenChange={setLookbookOpen}
        folderLabel={cookRecipe?.name ?? "Recipe"}
        sheets={lookbookSheets}
        onContinue={onContinueLookbook}
        continueLabel="Start step-by-step cook"
      />
    </div>
  );
}