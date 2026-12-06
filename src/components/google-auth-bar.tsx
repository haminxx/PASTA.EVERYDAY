"use client";

import Image from "next/image";
import { LogIn, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

export function GoogleAuthBar({ compact, dark }: { compact?: boolean; dark?: boolean }) {
  const { user, loading, apiEnabled, isAuthenticated, signInWithGoogle, signOut } =
    useAuth();

  if (!apiEnabled) {
    return (
      <p className={dark ? "text-[11px] text-[#9a8f82]" : "text-[11px] text-[#6b7464]"}>
        Demo mode · local only. Enable API proxy for Google sync.
      </p>
    );
  }

  if (loading) {
    return <span className="text-xs text-[#8a9484]">…</span>;
  }

  if (isAuthenticated && user) {
    return (
      <div
        className={`flex items-center gap-2 ${
          compact
            ? ""
            : dark
              ? "rounded-lg border border-[#3d3530] bg-[#1a1612] px-2 py-1"
              : "rounded-lg border border-[#dde5d6] bg-white px-2 py-1"
        }`}
      >
        {user.picture ? (
          <Image
            src={user.picture}
            alt=""
            width={28}
            height={28}
            className="rounded-full"
            unoptimized
          />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e8ede3] text-xs font-medium">
            {user.name.slice(0, 1)}
          </span>
        )}
        {!compact && (
          <div className="min-w-0 text-left">
            <p className="truncate text-xs font-medium">{user.name}</p>
            <p className="truncate text-[10px] text-[#8a9484]">{user.email}</p>
          </div>
        )}
        <Button variant="ghost" size="sm" onClick={() => signOut()} className="shrink-0">
          <LogOut className="h-4 w-4" />
          {!compact && "Sign out"}
        </Button>
      </div>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => signInWithGoogle()}
      className={
        dark
          ? "gap-2 border-[#3d3530] bg-[#1a1612] text-[#f0ebe3] hover:bg-[#221e1a]"
          : "gap-2 bg-white"
      }
    >
      <LogIn className="h-4 w-4" />
      Continue with Google
    </Button>
  );
}