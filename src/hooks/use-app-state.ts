"use client";

import { useCallback, useEffect, useState } from "react";
import { pullRemoteState, pushRemoteState } from "@/lib/cloud-store";
import { loadClientCatalog } from "@/lib/load-client-catalog";
import { loadLocalState, saveLocalState } from "@/lib/local-store";
import type { LocalAppState } from "@/lib/types";

export function useAppState() {
  const [state, setState] = useState<LocalAppState>(() => loadLocalState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    void (async () => {
      const catalog = await loadClientCatalog();
      setState((prev) => ({ ...prev, recipes: catalog }));
      const remote = await pullRemoteState();
      if (remote) {
        setState((prev) => ({
          ...remote,
          recipes: catalog,
        }));
      }
      setHydrated(true);
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveLocalState(state);
    const timer = window.setTimeout(() => {
      void pushRemoteState(state);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [state, hydrated]);

  const update = useCallback((fn: (prev: LocalAppState) => LocalAppState) => {
    setState((prev) => fn(prev));
  }, []);

  return { state, setState, update, hydrated };
}