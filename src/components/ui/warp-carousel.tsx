"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion } from "motion/react";
import type { WarpCard } from "@/lib/warp-types";
import { WARP_CAROUSEL_CARDS as PASTA_WARP_CARDS } from "@/lib/warp-pasta-cards";

export type { WarpCard } from "@/lib/warp-types";
export { WarpCardView };

export const WARP_CAROUSEL_CARDS: WarpCard[] = PASTA_WARP_CARDS;

export type WarpCarouselProps = {
  cards: WarpCard[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  onSelect?: (card: WarpCard, index: number) => void;
  className?: string;
};

function meshBackground(mesh: string[]) {
  const [a, b, c, d] = mesh;
  return {
    background: `
      radial-gradient(at 20% 30%, ${a} 0%, transparent 55%),
      radial-gradient(at 80% 20%, ${b} 0%, transparent 50%),
      radial-gradient(at 60% 80%, ${c} 0%, transparent 55%),
      radial-gradient(at 10% 90%, ${d} 0%, transparent 45%),
      linear-gradient(145deg, #1a1410 0%, #2d2520 100%)
    `,
  };
}

export function WarpCarousel({
  cards,
  index: controlledIndex,
  defaultIndex = 0,
  onIndexChange,
  onSelect,
  className = "",
}: WarpCarouselProps) {
  const [internalIndex, setInternalIndex] = useState(defaultIndex);
  const index = controlledIndex ?? internalIndex;
  const setIndex = useCallback(
    (next: number) => {
      const clamped = ((next % cards.length) + cards.length) % cards.length;
      if (controlledIndex === undefined) setInternalIndex(clamped);
      onIndexChange?.(clamped);
    },
    [cards.length, controlledIndex, onIndexChange]
  );

  const dragRef = useRef({ active: false, startX: 0, moved: false });
  const stageRef = useRef<HTMLDivElement>(null);

  const go = useCallback(
    (delta: number) => setIndex(index + delta),
    [index, setIndex]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "Enter") onSelect?.(cards[index], index);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cards, index, go, onSelect]);

  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = { active: true, startX: e.clientX, moved: false };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 8) dragRef.current.moved = true;
    if (Math.abs(dx) > 60) {
      go(dx > 0 ? -1 : 1);
      dragRef.current.startX = e.clientX;
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const { moved, active } = dragRef.current;
    dragRef.current.active = false;
    if (active && !moved) {
      const rect = stageRef.current?.getBoundingClientRect();
      if (rect) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
        if (dist < Math.min(rect.width, rect.height) * 0.35) {
          onSelect?.(cards[index], index);
        }
      }
    }
  };

  const cardTransforms = useMemo(() => {
    return cards.map((_, i) => {
      let offset = i - index;
      if (offset > cards.length / 2) offset -= cards.length;
      if (offset < -cards.length / 2) offset += cards.length;
      const abs = Math.abs(offset);
      const rotateY = offset * -38;
      const translateZ = 120 - abs * 55;
      const translateX = offset * 58;
      const scale = 1 - abs * 0.12;
      const opacity = abs > 2 ? 0 : 1 - abs * 0.22;
      const zIndex = 20 - abs;
      return { rotateY, translateZ, translateX, scale, opacity, zIndex, offset };
    });
  }, [cards, index]);

  if (!cards.length) return null;

  return (
    <div className={`select-none ${className}`}>
      <ul className="relative m-0 flex h-[min(72vw,420px)] w-full list-none items-center justify-center p-0">
        <div
          ref={stageRef}
          className="relative h-full w-full max-w-3xl cursor-grab active:cursor-grabbing"
          style={{ perspective: "1200px", perspectiveOrigin: "50% 42%" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {cards.map((card, i) => {
            const t = cardTransforms[i];
            if (t.opacity <= 0) return null;
            const isFront = t.offset === 0;
            return (
              <li
                key={card.id}
                className="absolute left-1/2 top-1/2 w-[min(78vw,300px)]"
                style={{
                  transform: `translate(-50%, -50%) translateX(${t.translateX}px) translateZ(${t.translateZ}px) rotateY(${t.rotateY}deg) scale(${t.scale})`,
                  transformStyle: "preserve-3d",
                  opacity: t.opacity,
                  zIndex: t.zIndex,
                  transition:
                    "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s",
                  pointerEvents: isFront ? "auto" : "none",
                }}
              >
                <WarpCardView card={card} active={isFront} />
              </li>
            );
          })}
        </div>
      </ul>
      <div className="mt-4 flex justify-center gap-2">
        <button
          type="button"
          aria-label="Previous"
          className="rounded-full border border-white/20 bg-black/30 px-4 py-2 text-sm text-white backdrop-blur hover:bg-black/50"
          onClick={() => go(-1)}
        >
          ←
        </button>
        <button
          type="button"
          aria-label="Next"
          className="rounded-full border border-white/20 bg-black/30 px-4 py-2 text-sm text-white backdrop-blur hover:bg-black/50"
          onClick={() => go(1)}
        >
          →
        </button>
      </div>
      <p className="mt-3 text-center text-xs text-white/50">
        Swipe or arrow keys · tap center to open
      </p>
    </div>
  );
}

function WarpCardView({
  card,
  active,
}: {
  card: WarpCard;
  active?: boolean;
}) {
  const titleLines = card.title.split("\n");
  return (
    <motion.article
      className="overflow-hidden rounded-2xl border border-white/15 shadow-2xl"
      style={meshBackground(card.mesh)}
      layout
      animate={active ? { scale: 1, y: 0 } : { scale: 0.94, y: 6 }}
      transition={{ type: "spring", stiffness: 280, damping: 26 }}
      whileHover={active ? { scale: 1.02 } : undefined}
    >
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            {titleLines.map((line, i) => (
              <h3
                key={i}
                className={`font-semibold tracking-tight text-white ${i === 0 ? "text-xl" : "text-sm text-white/85"}`}
              >
                {line}
              </h3>
            ))}
          </div>
          <div className="text-right font-mono">
            <span className="text-3xl font-bold tabular-nums text-white">
              {card.value}
            </span>
            <span className="block text-[10px] uppercase tracking-widest text-white/70">
              {card.unit}
            </span>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <span className="rounded-full bg-black/25 px-2.5 py-1 text-[11px] text-white/90 backdrop-blur">
            {card.labels[0]}
          </span>
          <span className="rounded-full bg-black/25 px-2.5 py-1 text-[11px] text-white/90 backdrop-blur">
            {card.labels[1]}
          </span>
        </div>
      </div>
      <div
        className={`border-t border-white/10 bg-black/20 px-6 py-3 text-xs leading-relaxed text-white/80 ${active ? "ring-1 ring-white/20" : ""}`}
      >
        {card.footer}
      </div>
    </motion.article>
  );
}