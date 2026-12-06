"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CookLayout } from "@/components/cook-layout";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useAppState } from "@/hooks/use-app-state";
import { unlockCodex } from "@/lib/local-store";
import { getSessionRecipe } from "@/lib/session";

export default function CompletePage() {
  const params = useParams();
  const sessionId = String(params.sessionId);
  const router = useRouter();
  const { state, update } = useAppState();
  const [uploading, setUploading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const data = useMemo(
    () => getSessionRecipe(state, sessionId),
    [state, sessionId]
  );

  if (!data) {
    return (
      <CookLayout title="Complete" step={4} totalSteps={4}>
        <Button onClick={() => router.push("/")}>Home</Button>
      </CookLayout>
    );
  }

  const { recipe } = data;

  const onFile = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result));
    reader.readAsDataURL(file);

    let photoUrl: string | undefined;

    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        const path = `cook-photos/${sessionId}-${Date.now()}.jpg`;
        const { error } = await supabase.storage
          .from("cook-photos")
          .upload(path, file, { upsert: true });
        if (!error) {
          const { data: pub } = supabase.storage.from("cook-photos").getPublicUrl(path);
          photoUrl = pub.publicUrl;
        }
      }
    } else {
      photoUrl = URL.createObjectURL(file);
    }

    setPhotoPreview(photoUrl ?? null);
    update((prev) => unlockCodex(prev, recipe.id, photoUrl));
    setUploading(false);
    setDone(true);
  };

  return (
    <CookLayout title="Codex unlock" step={4} totalSteps={4}>
      <p className="text-sm text-[#6b7464]">
        Upload a photo of your {recipe.name} to unlock the codex entry.
        {!isSupabaseConfigured() && (
          <span className="block mt-2 text-xs">
            Demo mode: photo stored locally until Supabase is configured.
          </span>
        )}
      </p>
      <div className="mt-6 rounded-xl border border-dashed border-[#c5d0bc] bg-white p-8 text-center">
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="mx-auto block text-sm"
          disabled={uploading}
          onChange={(e) => onFile(e.target.files?.[0] ?? null)}
        />
        {photoPreview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoPreview}
            alt="Your pasta"
            className="mx-auto mt-4 max-h-64 rounded-lg object-cover"
          />
        )}
      </div>
      {done ? (
        <div className="mt-6 space-y-3">
          <p className="text-center font-medium text-[#3d4a36]">
            Codex unlocked! · 코덱스 해제
          </p>
          <Button className="w-full" onClick={() => router.push("/codex")}>
            View codex
          </Button>
          <Button variant="outline" className="w-full" onClick={() => router.push("/")}>
            Dashboard
          </Button>
        </div>
      ) : (
        <Button
          variant="secondary"
          className="mt-6 w-full"
          disabled={uploading}
          onClick={() => {
            update((prev) => unlockCodex(prev, recipe.id));
            setDone(true);
          }}
        >
          Skip photo (demo unlock)
        </Button>
      )}
    </CookLayout>
  );
}