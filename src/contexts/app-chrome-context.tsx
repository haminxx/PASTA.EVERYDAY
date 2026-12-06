"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { LiquidGlassTabBar } from "@/components/ui/liquid-glass-tab-bar";

type AppChromeContextValue = {
  immersive: boolean;
  setImmersive: (value: boolean) => void;
};

const AppChromeContext = createContext<AppChromeContextValue | null>(null);

export function AppChromeProvider({ children }: { children: React.ReactNode }) {
  const [immersive, setImmersive] = useState(false);
  const value = useMemo(
    () => ({ immersive, setImmersive }),
    [immersive]
  );
  return (
    <AppChromeContext.Provider value={value}>{children}</AppChromeContext.Provider>
  );
}

export function useAppChrome() {
  const ctx = useContext(AppChromeContext);
  if (!ctx) {
    return {
      immersive: false,
      setImmersive: () => {},
    };
  }
  return ctx;
}

export function AppChromeShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { immersive } = useAppChrome();
  const hideTabBar = immersive || pathname.startsWith("/cook");

  return (
    <>
      <div className={hideTabBar ? "min-h-screen" : "min-h-screen pb-28"}>
        {children}
      </div>
      {!hideTabBar ? <LiquidGlassTabBar /> : null}
    </>
  );
}