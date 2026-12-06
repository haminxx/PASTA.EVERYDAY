"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ChefHat, Play, Star } from "lucide-react";
import { SafeRecipeImage } from "@/components/ui/safe-recipe-image";
import type { Dish } from "@/lib/dish-types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type DishOrbitCarouselProps = {
  dishes: Dish[];
  activeIndex?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  onPlayVideo?: (dish: Dish) => void;
  onCook?: (dish: Dish) => void;
  className?: string;
};

type DetailTab = "overview" | "ingredients";

function DishDetailPanel({
  dish,
  onPlayVideo,
  onCook,
}: {
  dish: Dish;
  onPlayVideo?: () => void;
  onCook?: () => void;
}) {
  const [tab, setTab] = useState<DetailTab>("overview");

  return (
    <div className="flex h-full flex-col rounded-2xl border border-[#f4d9c6]/15 bg-gradient-to-br from-[#2a241f]/95 to-[#1a1612]/90 p-5 shadow-xl backdrop-blur-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#c4956a]">
            {dish.region}
          </p>
          <h2 className="mt-1 text-xl font-semibold leading-tight text-[#f5efe6]">
            {dish.title}
          </h2>
          <p className="text-sm text-[#e8a87c]/90">{dish.subtitle}</p>
        </div>
        <div
          className="flex shrink-0 flex-col items-center rounded-xl px-3 py-2"
          style={{ backgroundColor: dish.accentSoft }}
        >
          <div className="flex items-center gap-1 text-[#f5efe6]">
            <Star className="h-4 w-4 fill-[#e8a87c] text-[#e8a87c]" />
            <span className="font-mono text-lg font-semibold">{dish.rating.toFixed(1)}</span>
          </div>
          <span className="text-[9px] uppercase tracking-wide text-[#b8a89a]">avg taste</span>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        {(["overview", "ingredients"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors",
              tab === key
                ? "bg-[#e8a87c]/25 text-[#f5e6d8]"
                : "text-[#9a8f82] hover:bg-white/5"
            )}
          >
            {key}
          </button>
        ))}
      </div>

      <div className="mt-4 min-h-0 flex-1 overflow-y-auto text-sm leading-relaxed text-[#d4c8bc]">
        {tab === "overview" ? (
          <div className="space-y-3">
            <p>{dish.history}</p>
            <p className="text-[#b8a89a]">{dish.socialContext}</p>
            <p className="text-xs text-[#8a7f72]">
              {dish.chefLabel} · {dish.kitchenLabel}
            </p>
          </div>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {dish.ingredientDetails.map((ing) => (
              <li
                key={ing.name}
                className="flex items-center gap-2 rounded-lg border border-[#3d3530] bg-[#12100e]/60 p-2"
              >
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md">
                  <SafeRecipeImage src={ing.imageUrl} alt={ing.name} fill sizes="40px" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-[#f0ebe3]">{ing.name}</p>
                  {ing.amount ? (
                    <p className="text-[10px] text-[#8a7f72]">{ing.amount}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {dish.youtubeVideoId ? (
          <Button
            type="button"
            variant="outline"
            className="border-[#3d3530] bg-transparent text-[#f0ebe3] hover:bg-[#221e1a]"
            onClick={onPlayVideo}
          >
            <Play className="h-4 w-4" />
            Play video
          </Button>
        ) : null}
        <Button
          type="button"
          className="flex-1 bg-[#e8a87c] text-[#1a1410] hover:bg-[#f4d9c6]"
          onClick={onCook}
        >
          <ChefHat className="h-4 w-4" />
          Cook this dish
        </Button>
      </div>
    </div>
  );
}

export function DishOrbitCarousel({
  dishes,
  activeIndex: controlledIndex,
  defaultIndex = 0,
  onIndexChange,
  onPlayVideo,
  onCook,
  className,
}: DishOrbitCarouselProps) {
  const [internalIndex, setInternalIndex] = useState(defaultIndex);
  const index = controlledIndex ?? internalIndex;
  const setIndex = useCallback(
    (next: number) => {
      const len = dishes.length;
      if (!len) return;
      const clamped = ((next % len) + len) % len;
      if (controlledIndex === undefined) setInternalIndex(clamped);
      onIndexChange?.(clamped);
    },
    [controlledIndex, dishes.length, onIndexChange]
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dragRef = useRef({ startX: 0, active: false });

  const layoutOrbit = useCallback(() => {
    const len = dishes.length;
    if (!len || !stageRef.current) return;

    const stageW = stageRef.current.offsetWidth;
    const radiusX = Math.min(140, stageW * 0.32);
    const radiusZ = 90;

    for (let i = 0; i < len; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const offset = i - index;
      const angle = (offset / len) * Math.PI * 1.35 - Math.PI / 2;
      const x = Math.sin(angle) * radiusX;
      const depth = Math.cos(angle);
      const z = depth * radiusZ;
      const scale = 0.72 + (depth + 1) * 0.18;
      const opacity = depth < -0.2 ? 0.35 : 0.55 + depth * 0.45;

      gsap.to(el, {
        x,
        z,
        scale,
        opacity,
        duration: 0.75,
        ease: "power3.out",
        overwrite: true,
      });
    }
  }, [dishes.length, index]);

  useEffect(() => {
    layoutOrbit();
    const onResize = () => layoutOrbit();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [layoutOrbit]);

  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = { startX: e.clientX, active: true };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return;
    const delta = e.clientX - dragRef.current.startX;
    dragRef.current.active = false;
    if (Math.abs(delta) > 48) setIndex(index + (delta < 0 ? 1 : -1));
  };

  const activeDish = dishes[index];

  if (!dishes.length) {
    return (
      <p className="text-center text-sm text-[#9a8f82]">No dishes for today.</p>
    );
  }

  return (
    <div
      className={cn(
        "grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)] lg:items-start",
        className
      )}
    >
      <div className="order-2 flex flex-col lg:order-1">
        <p className="mb-2 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-[#c4956a]">
          Today&apos;s orbit · swipe
        </p>
        <div
          ref={stageRef}
          className="relative mx-auto h-[min(52vw,340px)] min-h-[280px] w-full max-w-lg touch-pan-y sm:h-[340px]"
          style={{ perspective: 900 }}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="pointer-events-none absolute inset-0 rounded-full bg-[#e8a87c]/5 blur-3xl" />
          {dishes.map((dish, i) => {
            const isFront = i === index;
            return (
              <button
                key={dish.id}
                type="button"
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className={cn(
                  "absolute left-1/2 top-1/2 w-[70%] max-w-[260px] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-2xl border text-left transition-shadow sm:w-[62%] sm:max-w-[240px]",
                  isFront
                    ? "border-[#e8a87c]/50 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                    : "border-[#3d3530]/80"
                )}
                style={{ transformStyle: "preserve-3d" }}
                onClick={() => setIndex(i)}
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#1a1612]">
                  <SafeRecipeImage
                    src={dish.heroImage}
                    alt={dish.recipe.name}
                    fill
                    sizes="(max-width:768px) 260px, 220px"
                    priority={isFront}
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1a1410] via-[#1a1410]/90 to-transparent p-3">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug text-[#f5efe6]">
                      {dish.recipe.name}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-[#e8a87c]">{dish.region}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex justify-center gap-2">
          {dishes.map((d, i) => (
            <button
              key={d.id}
              type="button"
              aria-label={`Select ${d.recipe.name}`}
              className={cn(
                "h-2 rounded-full transition-all",
                i === index ? "w-6 bg-[#e8a87c]" : "w-2 bg-[#3d3530]"
              )}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </div>

      {activeDish ? (
        <div className="order-1 lg:order-2 lg:sticky lg:top-20">
          <DishDetailPanel
            dish={activeDish}
            onPlayVideo={() => onPlayVideo?.(activeDish)}
            onCook={() => onCook?.(activeDish)}
          />
        </div>
      ) : null}
    </div>
  );
}