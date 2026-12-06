"use client";

import { useCallback, useEffect, useState } from "react";
import { pullRemoteState, pushRemoteState } from "@/lib/cloud-store";
import { loadLocalState, saveLocalState } from "@/lib/local-store";
import type { LocalAppState } from "@/lib/types";

export function useAppState() {
  const [state, setState] = useState<LocalAppState>(() => loadLocalState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    pullRemoteState().then((remote) => {
      if (remote) setState(remote);
      setHydrated(true);
    });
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