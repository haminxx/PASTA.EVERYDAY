"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CookLayout } from "@/components/cook-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAppState } from "@/hooks/use-app-state";
import { getSessionRecipe } from "@/lib/session";

export default function StepsPage() {
  const params = useParams();
  const sessionId = String(params.sessionId);
  const router = useRouter();
  const { state, update } = useAppState();
  const [index, setIndex] = useState(0);

  const data = useMemo(
    () => getSessionRecipe(state, sessionId),
    [state, sessionId]
  );

  if (!data) {
    return (
      <CookLayout title="Session not found" step={3} totalSteps={4}>
        <Button onClick={() => router.push("/")}>Home</Button>
      </CookLayout>
    );
  }

  const { recipe } = data;
  const steps = recipe.steps.sort((a, b) => a.order - b.order);
  const step = steps[index];

  const finish = () => {
    if (index < steps.length - 1) {
      setIndex((i) => i + 1);
      return;
    }
    update((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId ? { ...s, status: "complete" } : s
      ),
    }));
    router.push(`/cook/${sessionId}/complete`);
  };

  return (
    <CookLayout title={recipe.name} step={3} totalSteps={4}>
      {step?.imageUrl && (
        <div className="relative mb-4 aspect-video overflow-hidden rounded-xl">
          <Image
            src={step.imageUrl}
            alt={step.title}
            fill
            className="object-cover"
            unoptimized
          />
        </div>
      )}
      <Card>
        <CardContent className="p-6">
          <p className="font-mono text-xs text-[#8a9484]">
            Step {step?.order} · {step?.titleKo ?? step?.title}
          </p>
          <h2 className="mt-1 text-xl font-semibold">{step?.title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4a5244]">{step?.body}</p>
        </CardContent>
      </Card>

      <div className="mt-6 overflow-hidden rounded-xl border border-[#dde5d6] bg-black/5">
        <div className="aspect-video w-full">
          <iframe
            title="Cooking video"
            className="h-full w-full"
            src={`https://www.youtube.com/embed/${recipe.youtubeVideoId}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>

      <StepsNav
        index={index}
        total={steps.length}
        onPrev={() => setIndex((i) => Math.max(0, i - 1))}
        onNext={finish}
      />
    </CookLayout>
  );
}

function StepsNav({
  index,
  total,
  onPrev,
  onNext,
}: {
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <motion.div
      className="mt-6 flex gap-3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <Button variant="outline" disabled={index === 0} onClick={onPrev} className="flex-1">
        Previous
      </Button>
      <Button onClick={onNext} className="flex-1">
        {index < total - 1 ? "Next step" : "Complete cook"}
      </Button>
    </motion.div>
  );
}