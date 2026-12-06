"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useMemo } from "react";
import { CookLayout } from "@/components/cook-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAppState } from "@/hooks/use-app-state";
import { getSessionRecipe } from "@/lib/session";

function StorySection({
  title,
  titleKo,
  body,
}: {
  title: string;
  titleKo: string;
  body: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-b border-[#e8ede3] pb-4 last:border-0"
    >
      <p className="font-mono text-[10px] uppercase tracking-widest text-[#8a9484]">
        {titleKo}
      </p>
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[#4a5244]">{body}</p>
    </motion.div>
  );
}

export default function StoryPage() {
  const params = useParams();
  const sessionId = String(params.sessionId);
  const router = useRouter();
  const { state, update } = useAppState();

  const data = useMemo(
    () => getSessionRecipe(state, sessionId),
    [state, sessionId]
  );

  if (!data) {
    return (
      <CookLayout title="Session not found" step={1} totalSteps={4}>
        <p className="text-[#6b7464]">Start from the dashboard.</p>
        <Button className="mt-4" onClick={() => router.push("/")}>
          Home
        </Button>
      </CookLayout>
    );
  }

  const { recipe } = data;

  return (
    <CookLayout title={recipe.name} step={1} totalSteps={4}>
      <div className="relative mb-6 aspect-video overflow-hidden rounded-2xl">
        <Image
          src={recipe.heroImage}
          alt={recipe.name}
          fill
          className="object-cover"
          unoptimized
        />
      </div>
      {recipe.isVariant && (
        <p className="mb-4 rounded-lg bg-[#e8ede3] px-3 py-2 text-sm">
          Your variant · {recipe.substituteNotes}
        </p>
      )}
      <Card>
        <CardContent className="space-y-4 p-6">
          <StorySection title="Region" titleKo="지역" body={recipe.region} />
          <StorySection title="History" titleKo="역사" body={recipe.history} />
          <StorySection
            title="Social context"
            titleKo="문화"
            body={recipe.socialContext}
          />
        </CardContent>
      </Card>
      <Button
        className="mt-6 w-full"
        size="lg"
        onClick={() => {
          update((prev) => ({
            ...prev,
            sessions: prev.sessions.map((s) =>
              s.id === sessionId ? { ...s, status: "ingredients" } : s
            ),
          }));
          router.push(`/cook/${sessionId}/ingredients`);
        }}
      >
        Ingredient checklist · 재료 확인
      </Button>
    </CookLayout>
  );
}