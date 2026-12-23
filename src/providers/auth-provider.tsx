"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { refreshAccessToken } from "@/lib/api/axios";
import { tokenStore } from "@/lib/api/token-store";
import {
  getMeRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
} from "@/modules/auth/services/auth.api";
import type {
  AuthUser,
  LoginPayload,
  MerchantMembership,
  RegisterPayload,
} from "@/modules/auth/types/auth.types";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: AuthUser | null;
  memberships: MerchantMembership[];
  status: AuthStatus;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const loadProfile = useCallback(async () => {
    const profile = await getMeRequest();
    setUser(profile);
    setStatus("authenticated");
    return profile;
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        await refreshAccessToken();
        if (!active) return;
        await loadProfile();
      } catch {
        if (!active) return;
        tokenStore.clear();
        setUser(null);
        setStatus("unauthenticated");
      }
    }

    void restoreSession();

    const unsubscribe = tokenStore.onExpired(() => {
      queryClient.clear();
      setUser(null);
      setStatus("unauthenticated");
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadProfile, queryClient]);

  const completeSignIn = useCallback(
    async (accessToken: string) => {
      tokenStore.set(accessToken);
      try {
        await loadProfile();
      } catch (error) {
        tokenStore.clear();
        setUser(null);
        setStatus("unauthenticated");
        throw error;
      }
    },
    [loadProfile],
  );

  const login = useCallback(
    async (payload: LoginPayload) => {
      const result = await loginRequest(payload);
      queryClient.clear();
      await completeSignIn(result.accessToken);
    },
    [completeSignIn, queryClient],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const result = await registerRequest(payload);
      queryClient.clear();
      await completeSignIn(result.accessToken);
    },
    [completeSignIn, queryClient],
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Local session must still be cleared if the API is unreachable.
    } finally {
      tokenStore.clear();
      queryClient.clear();
      setUser(null);
      setStatus("unauthenticated");
    }
  }, [queryClient]);

  const refreshProfile = useCallback(async () => {
    if (status !== "authenticated") return;
    await loadProfile();
  }, [loadProfile, status]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      memberships: user?.memberships ?? [],
      status,
      login,
      register,
      logout,
      refreshProfile,
    }),
    [user, status, login, register, logout, refreshProfile],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = use(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
