"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchAuthMe,
  logout as authLogout,
  startGoogleLogin,
  type AuthUser,
} from "@/lib/auth-client";
import { isApiConfigured } from "@/lib/api-client";

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiEnabled] = useState(isApiConfigured);

  const refresh = useCallback(async () => {
    if (!isApiConfigured()) {
      setUser(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const me = await fetchAuthMe();
    setUser(me.authenticated ? me.user : null);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    user,
    loading,
    apiEnabled,
    isAuthenticated: Boolean(user),
    signInWithGoogle: () => startGoogleLogin(),
    signOut: () => authLogout(),
    refresh,
  };
}