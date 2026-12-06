"use client";

import { useCallback, useEffect, useState } from "react";
import { loadLocalState, saveLocalState } from "@/lib/local-store";
import type { LocalAppState } from "@/lib/types";

export function useAppState() {
  const [state, setState] = useState<LocalAppState>(() => loadLocalState());

  useEffect(() => {
    saveLocalState(state);
  }, [state]);

  const update = useCallback((fn: (prev: LocalAppState) => LocalAppState) => {
    setState((prev) => fn(prev));
  }, []);

  return { state, setState, update };
}