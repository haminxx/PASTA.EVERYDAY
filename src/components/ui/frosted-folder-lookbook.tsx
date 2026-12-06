"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, FolderOpen, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type LookbookSheet = {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  body?: string;
  checklist?: string[];
};

type FrostedFolderLookbookProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folderLabel?: string;
  sheets: LookbookSheet[];
  onContinue: (sheet: LookbookSheet) => void;
  continueLabel?: string;
};

export function FrostedFolderLookbook({
  open,
  onOpenChange,
  folderLabel = "Today's pasta",
  sheets,
  onContinue,
  continueLabel = "Start cooking",
}: FrostedFolderLookbookProps) {
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  const [activeIndex, setActiveIndex] = useState(0);

  const activeSheet = sheets[activeIndex] ?? sheets[0];

  useEffect(() => {
    if (open) {
      setPhase("closed");
      setActiveIndex(0);
    }
  }, [open]);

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
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a1410]/70 p-4 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
      >
        <motion.div
          className="relative flex max-h-[90vh] w-full max-w-lg flex-col"
          initial={{ scale: 0.92, y: 24 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={handleClose}
            className="absolute -right-2 -top-2 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-[#2a241f] text-[#f0ebe3] shadow-md ring-1 ring-[#e8a87c]/30"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="perspective-[1200px]">
            <motion.div
              className="relative mx-auto w-full max-w-md rounded-2xl border border-[#f4d9c6]/20 bg-gradient-to-br from-[#2a241f]/95 to-[#1a1612]/90 p-6 shadow-2xl backdrop-blur-xl"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="absolute inset-x-6 top-0 h-8 rounded-b-lg bg-[#c4956a]/90 shadow-md" />
              <div className="mt-6 flex items-center gap-2 text-[#f0ebe3]">
                <FolderOpen className="h-5 w-5 text-[#e8a87c]" />
                <span className="text-sm font-semibold tracking-wide">{folderLabel}</span>
              </div>

              <div className="relative mt-4 min-h-[280px]">
                {sheets.map((sheet, sheetIndex) => {
                  const offset = sheetIndex - activeIndex;
                  const isFront = sheetIndex === activeIndex;
                  return (
                    <motion.div
                      key={sheet.id}
                      className="absolute inset-0 flex max-h-[min(52vh,420px)] flex-col overflow-hidden rounded-xl border border-white/15 bg-[#221e1a] shadow-lg"
                      initial={false}
                      animate={{
                        rotateY: phase === "open" ? offset * -4 : 0,
                        x: phase === "open" ? offset * 14 : 0,
                        y: phase === "open" ? -offset * 8 : sheetIndex * 4,
                        scale: isFront ? 1 : 0.96,
                        opacity:
                          phase === "open" ? (Math.abs(offset) > 2 ? 0 : 1) : sheetIndex === 0 ? 1 : 0.5,
                        zIndex: 10 - Math.abs(offset),
                      }}
                      transition={{ type: "spring", stiffness: 120, damping: 18 }}
                    >
                      <div className="relative h-36 w-full shrink-0 sm:h-44">
                        <Image
                          src={sheet.imageUrl}
                          alt={sheet.title}
                          fill
                          className="object-cover"
                          sizes="400px"
                          unoptimized
                        />
                      </div>
                      <div className="flex-1 overflow-y-auto p-4">
                        <p className="text-lg font-semibold text-[#f5efe6]">{sheet.title}</p>
                        {sheet.subtitle ? (
                          <p className="mt-1 text-sm text-[#c4956a]">{sheet.subtitle}</p>
                        ) : null}
                        {sheet.body ? (
                          <p className="mt-2 text-sm leading-relaxed text-[#d4c8bc]">
                            {sheet.body}
                          </p>
                        ) : null}
                        {sheet.checklist?.length ? (
                          <ul className="mt-3 space-y-1.5">
                            {sheet.checklist.map((line) => (
                              <li
                                key={line}
                                className="flex items-start gap-2 text-sm text-[#e8dfd4]"
                              >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e8a87c]" />
                                {line}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {phase === "closed" && (
                <motion.div
                  className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-[#1a1612]/50 backdrop-blur-md"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <p className="mb-4 text-center text-sm font-medium text-[#f0ebe3]">
                    Open recipe folder
                    <br />
                    <span className="text-[#9a8f82]">레시피 폴더 열기</span>
                  </p>
                  <Button
                    onClick={handleOpen}
                    size="lg"
                    className="bg-[#e8a87c] text-[#1a1410] hover:bg-[#f4d9c6]"
                  >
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
                    className="h-full w-full origin-top rounded-2xl bg-gradient-to-b from-[#e8a87c]/25 to-transparent"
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
                      i === activeIndex ? "bg-[#e8a87c]" : "bg-[#3d3530]"
                    )}
                    onClick={() => setActiveIndex(i)}
                    aria-label={`Sheet ${i + 1}`}
                  />
                ))}
              </div>
              <Button
                size="lg"
                className="w-full max-w-md bg-[#e8a87c] text-[#1a1410] hover:bg-[#f4d9c6]"
                onClick={() => onContinue(activeSheet)}
              >
                {continueLabel}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}