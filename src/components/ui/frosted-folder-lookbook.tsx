"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, FolderOpen, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type LookbookSheet = {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
};

type FrostedFolderLookbookProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folderLabel?: string;
  sheets: LookbookSheet[];
  onContinue: (sheet: LookbookSheet) => void;
};

export function FrostedFolderLookbook({
  open,
  onOpenChange,
  folderLabel = "Today's pasta",
  sheets,
  onContinue,
}: FrostedFolderLookbookProps) {
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  const [activeIndex, setActiveIndex] = useState(0);

  const activeSheet = sheets[activeIndex] ?? sheets[0];

  const handleOpen = useCallback(() => {
    setPhase("opening");
    window.setTimeout(() => setPhase("open"), 700);
  }, []);

  const handleClose = useCallback(() => {
    setPhase("closed");
    onOpenChange(false);
  }, [onOpenChange]);

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#2d3328]/40 p-4 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
      >
        <motion.div
          className="relative w-full max-w-lg"
          initial={{ scale: 0.92, y: 24 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={handleClose}
            className="absolute -right-2 -top-2 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-md"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="perspective-[1200px]">
            <motion.div
              className={cn(
                "relative mx-auto aspect-[4/3] w-full max-w-md rounded-2xl border border-white/20 bg-gradient-to-br from-[#2a241f]/95 to-[#1a1612]/90 p-6 shadow-2xl backdrop-blur-xl"
              )}
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="absolute inset-x-6 top-0 h-8 rounded-b-lg bg-[#5c6b52]/90 shadow-md" />
              <div className="mt-6 flex items-center gap-2 text-[#2d3328]">
                <FolderOpen className="h-5 w-5 text-[#5c6b52]" />
                <span className="text-sm font-semibold tracking-wide">{folderLabel}</span>
              </div>

              <div className="relative mt-4 h-[280px]">
                {sheets.map((sheet, index) => {
                  const offset = index - activeIndex;
                  const isFront = index === activeIndex;
                  return (
                    <motion.div
                      key={sheet.id}
                      className="absolute inset-0 overflow-hidden rounded-xl border border-white/50 bg-white shadow-lg"
                      initial={false}
                      animate={{
                        rotateY: phase === "open" ? offset * -4 : 0,
                        x: phase === "open" ? offset * 14 : 0,
                        y: phase === "open" ? -offset * 8 : index * 4,
                        scale: isFront ? 1 : 0.96,
                        opacity: phase === "open" ? (Math.abs(offset) > 2 ? 0 : 1) : index === 0 ? 1 : 0.5,
                        zIndex: 10 - Math.abs(offset),
                      }}
                      transition={{ type: "spring", stiffness: 120, damping: 18 }}
                    >
                      <div className="relative h-44 w-full">
                        <Image
                          src={sheet.imageUrl}
                          alt={sheet.title}
                          fill
                          className="object-cover"
                          sizes="400px"
                          unoptimized
                        />
                      </div>
                      <div className="p-4">
                        <p className="text-lg font-semibold text-[#2d3328]">{sheet.title}</p>
                        {sheet.subtitle && (
                          <p className="mt-1 text-sm text-[#6b7464]">{sheet.subtitle}</p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {phase === "closed" && (
                <motion.div
                  className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-white/30 backdrop-blur-md"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <p className="mb-4 text-center text-sm font-medium text-[#3d4638]">
                    Tap to reveal today&apos;s dish
                    <br />
                    <span className="text-[#6b7464]">오늘의 파스타 열기</span>
                  </p>
                  <Button onClick={handleOpen} size="lg">
                    Open folder
                  </Button>
                </motion.div>
              )}

              {phase === "opening" && (
                <motion.div
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <motion.div
                    className="h-full w-full origin-top rounded-2xl bg-gradient-to-b from-[#5c6b52]/20 to-transparent"
                    initial={{ rotateX: 0 }}
                    animate={{ rotateX: -75 }}
                    transition={{ duration: 0.65 }}
                  />
                </motion.div>
              )}
            </motion.div>
          </div>

          {phase === "open" && activeSheet && (
            <motion.div
              className="mt-6 flex flex-col items-center gap-3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex gap-2">
                {sheets.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={cn(
                      "h-2 w-2 rounded-full transition-colors",
                      i === activeIndex ? "bg-[#5c6b52]" : "bg-[#c5d0bc]"
                    )}
                    onClick={() => setActiveIndex(i)}
                    aria-label={`Sheet ${i + 1}`}
                  />
                ))}
              </div>
              <Button
                size="lg"
                className="w-full max-w-md"
                onClick={() => onContinue(activeSheet)}
              >
                Continue to story
                <ChevronRight className="h-4 w-4" />
              </Button>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}