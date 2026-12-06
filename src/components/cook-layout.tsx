"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export function CookLayout({
  title,
  step,
  totalSteps,
  children,
}: {
  title: string;
  step: number;
  totalSteps: number;
  children: React.ReactNode;
}) {
  const pct = Math.round((step / totalSteps) * 100);
  return (
    <div className="min-h-screen bg-[#f4f6f1]">
      <header className="border-b border-[#d8e0d2] bg-white/80 px-4 py-4 backdrop-blur-md md:px-8">
        <div className="mx-auto flex max-w-3xl items-center gap-4">
          <Button variant="ghost" size="sm" className="gap-2" asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to menu
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold text-[#2d3328]">{title}</h1>
            <p className="text-xs text-[#6b7464]">
              Step {step} of {totalSteps}
            </p>
          </div>
        </div>
        <div className="mx-auto mt-3 max-w-3xl">
          <Progress value={pct} />
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8 md:px-8">{children}</main>
    </div>
  );
}