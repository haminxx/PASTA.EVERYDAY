"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { normalizeYoutubeId } from "@/lib/recipe-images";

type YoutubePlayerModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  videoId: string;
  title?: string;
};

export function YoutubePlayerModal({
  open,
  onOpenChange,
  videoId,
  title = "Recipe video",
}: YoutubePlayerModalProps) {
  const id = normalizeYoutubeId(videoId);
  const show = open && Boolean(id);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1a1410]/85 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onOpenChange(false)}
        >
          <motion.div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-[#221e1a] shadow-2xl"
            initial={{ scale: 0.94, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <p className="text-sm font-medium text-[#f0ebe3]">{title}</p>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Close video"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {show ? (
              <div className="relative aspect-video w-full bg-black">
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
                  title={title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="flex aspect-video items-center justify-center bg-[#1a1612] px-6 text-center text-sm text-[#9a8f82]">
                No video linked for this dish yet. Try another recipe from today&apos;s
                orbit.
              </div>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}