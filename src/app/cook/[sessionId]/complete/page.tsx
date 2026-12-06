"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CookLayout } from "@/components/cook-layout";
import { Button } from "@/components/ui/button";
import { uploadCookPhoto } from "@/lib/cloud-store";
import { isApiConfigured } from "@/lib/api-client";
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

    if (isApiConfigured()) {
      photoUrl = (await uploadCookPhoto(sessionId, file)) ?? undefined;
    } else {
      photoUrl = URL.createObjectURL(file);
    }

    if (photoUrl) setPhotoPreview(photoUrl);
    update((prev) => unlockCodex(prev, recipe.id, photoUrl));
    setUploading(false);
    setDone(true);
  };

  return (
    <CookLayout title="Codex unlock" step={4} totalSteps={4}>
      <p className="text-sm text-[#6b7464]">
        Upload a photo of your {recipe.name} to unlock the codex entry.
        {isApiConfigured() && (
          <span className="mt-2 block text-xs">
            Sign in with Google to upload photos to R2; otherwise use demo unlock below.
          </span>
        )}
        {!isApiConfigured() && (
          <span className="mt-2 block text-xs">
            Demo mode: photo stays in-browser until API proxy is enabled.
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