"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FrostedFolderLookbook } from "@/components/ui/frosted-folder-lookbook";
import { Button } from "@/components/ui/button";
import { WarpCarousel } from "@/components/ui/warp-carousel";
import {
  buildWarpCardsFromRecipes,
  recipeForWarpCard,
} from "@/lib/warp-pasta-cards";
import {
  createSession,
  loadLocalState,
  pickTodaysPasta,
  saveLocalState,
} from "@/lib/local-store";
import type { PastaRecipe } from "@/lib/types";
import type { WarpCard } from "@/lib/warp-types";

type CookStartStageProps = {
  recipes: PastaRecipe[];
  initialRecipeId?: string | null;
  todayMode?: boolean;
};

export function CookStartStage({
  recipes,
  initialRecipeId,
  todayMode,
}: CookStartStageProps) {
  const router = useRouter();
  const canonical = useMemo(
    () => recipes.filter((r) => !r.isVariant),
    [recipes]
  );
  const cards = useMemo(
    () => buildWarpCardsFromRecipes(canonical),
    [canonical]
  );

  const defaultIndex = useMemo(() => {
    if (initialRecipeId) {
      const i = cards.findIndex((c) => c.id === initialRecipeId);
      if (i >= 0) return i;
    }
    if (todayMode) {
      const state = loadLocalState();
      const pasta = pickTodaysPasta(state);
      const i = cards.findIndex((c) => c.id === pasta.id);
      return i >= 0 ? i : 0;
    }
    return 0;
  }, [cards, initialRecipeId, todayMode]);

  const [index, setIndex] = useState(defaultIndex);
  const [selectedRecipe, setSelectedRecipe] = useState<PastaRecipe | null>(null);
  const [lookbookOpen, setLookbookOpen] = useState(false);

  const frontCard = cards[index];
  const frontRecipe = useMemo(
    () => (frontCard ? recipeForWarpCard(frontCard.id, canonical) : undefined),
    [frontCard, canonical]
  );

  const openLookbook = useCallback(
    (card: WarpCard) => {
      const recipe = recipeForWarpCard(card.id, canonical);
      if (!recipe) return;
      setSelectedRecipe(recipe);
      setLookbookOpen(true);
    },
    [canonical]
  );

  const onContinueLookbook = useCallback((_sheet?: { id: string }) => {
    const recipe =
      (selectedRecipe ??
        (_sheet?.id
          ? recipeForWarpCard(_sheet.id, canonical)
          : undefined)) ??
      frontRecipe;
    if (!recipe) return;
    const state = loadLocalState();
    const session = createSession(recipe.id);
    const next = { ...state, sessions: [...state.sessions, session] };
    saveLocalState(next);
    setLookbookOpen(false);
    router.push(`/cook/${session.id}/story`);
  }, [selectedRecipe, frontRecipe, canonical, router]);

  const sheets = useMemo(() => {
    const r = selectedRecipe ?? frontRecipe;
    if (!r) return [];
    return [
      {
        id: r.id,
        title: r.name,
        subtitle: `${r.region} · ${r.slug}`,
        imageUrl: r.heroImage,
      },
    ];
  }, [selectedRecipe, frontRecipe]);

  return (
    <div className="min-h-screen bg-[#14110f] text-white">
      <header className="flex items-center gap-3 border-b border-white/10 px-4 py-4 md:px-8">
        <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-lg font-semibold">Choose your pasta</h1>
          <p className="text-xs text-white/55">
            Warp carousel · 오늘의 파스타 고르기
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
        <WarpCarousel
          cards={cards}
          index={index}
          onIndexChange={setIndex}
          onSelect={openLookbook}
        />

        {frontCard && frontRecipe && (
          <section className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <p className="font-mono text-[10px] uppercase tracking-widest text-white/45">
              Front card · 현재 선택
            </p>
            <h2 className="mt-2 text-xl font-semibold">{frontRecipe.name}</h2>
            {frontRecipe.nameKo && (
              <p className="text-sm text-white/70">{frontRecipe.nameKo}</p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              {frontCard.footer}
            </p>
            <p className="mt-3 text-sm text-white/65">{frontRecipe.history}</p>
            <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-white/50">
              Ingredients · 재료
            </h3>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {frontRecipe.ingredients.map((ing) => (
                <li
                  key={ing.id}
                  className="rounded-lg bg-black/25 px-3 py-2 text-sm text-white/90"
                >
                  {ing.name}
                  {ing.amount ? (
                    <span className="text-white/50"> · {ing.amount}</span>
                  ) : null}
                </li>
              ))}
            </ul>
            <Button
              className="mt-6 w-full bg-[#e8a87c] text-[#1a1410] hover:bg-[#f4d9c6]"
              size="lg"
              onClick={() => openLookbook(frontCard)}
            >
              Open recipe · Cook this
            </Button>
          </section>
        )}
      </div>

      <FrostedFolderLookbook
        open={lookbookOpen}
        onOpenChange={setLookbookOpen}
        sheets={sheets}
        onContinue={onContinueLookbook}
      />
    </div>
  );
}