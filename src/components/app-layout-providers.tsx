"use client";

import { AppChromeProvider, AppChromeShell } from "@/contexts/app-chrome-context";

export function AppLayoutProviders({ children }: { children: React.ReactNode }) {
  return (
    <AppChromeProvider>
      <AppChromeShell>{children}</AppChromeShell>
    </AppChromeProvider>
  );
}