"use client";

import { GoogleAuthBar } from "@/components/google-auth-bar";
import { Card, CardContent } from "@/components/ui/card";
import { useAppState } from "@/hooks/use-app-state";

export default function ProfilePage() {
  const { state } = useAppState();
  const canonical = state.recipes.filter((r) => !r.isVariant);

  return (
    <div className="min-h-screen bg-[#12100e] px-4 pt-8 text-[#f0ebe3] md:px-8">
      <header className="mx-auto max-w-md pb-6">
        <h1 className="text-2xl font-semibold text-[#f5efe6]">Profile</h1>
        <p className="text-sm text-[#9a8f82]">Account &amp; sync</p>
      </header>
      <Card className="mx-auto max-w-md border-[#3d3530] bg-[#221e1a]/90">
        <CardContent className="space-y-4 p-5">
          <div>
            <p className="text-xs uppercase tracking-wide text-[#8a7f72]">Stats</p>
            <ul className="mt-2 space-y-1 text-sm">
              <li>Cooks completed: {state.cooksCompleted}</li>
              <li>
                Codex: {state.codex.length} / {canonical.length}
              </li>
              <li>Pantry items: {state.pantry.length}</li>
            </ul>
          </div>
          <GoogleAuthBar dark />
          <p className="text-[11px] leading-relaxed text-[#9a8f82]">
            Sign in with Google to sync pantry, codex, and cook photos to Cloudflare R2.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}