"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { LoginForm } from "@/components/auth/login-form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { clearAuthToken, clientApi, setAuthToken } from "@/lib/api/client";
import { getMe, signOut } from "@/lib/api/endpoints/users";
import { refreshAccessToken } from "@/lib/api/refresh";
import { SESSION_EXPIRED_EVENT } from "@/lib/auth-token";
import type { CurrentUser } from "@/lib/types";

/** Avoids a refresh request on every navigation while logged out. Reset once a user is known. */
let triedLoggedOutRefresh = false;

type AuthContextValue = {
  userPromise: Promise<CurrentUser | null>;
  /** Set right after login/logout so the UI updates before the server refresh lands. */
  override: { user: CurrentUser | null } | null;
  login: (token: string) => Promise<CurrentUser>;
  logout: () => Promise<void>;
  openLogin: (reason?: string) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  userPromise,
  children,
}: {
  userPromise: Promise<CurrentUser | null>;
  children: ReactNode;
}) {
  const router = useRouter();
  const [override, setOverride] = useState<AuthContextValue["override"]>(null);
  const [trackedPromise, setTrackedPromise] = useState(userPromise);
  const [loginReason, setLoginReason] = useState<string | null>(null);

  // A fresh promise from the server (after router.refresh) is the source of truth again.
  if (trackedPromise !== userPromise) {
    setTrackedPromise(userPromise);
    setOverride(null);
  }

  const login = useCallback(
    async (token: string) => {
      setAuthToken(token);
      const user = await getMe(clientApi());
      setOverride({ user });
      setLoginReason(null);
      router.refresh();
      return user;
    },
    [router],
  );

  const logout = useCallback(async () => {
    try {
      await signOut(clientApi());
    } catch {
      // An expired token cannot be revoked; log out locally anyway.
    }
    clearAuthToken();
    setOverride({ user: null });
    router.refresh();
  }, [router]);

  const openLogin = useCallback((reason?: string) => setLoginReason(reason ?? "Log in to continue."), []);

  useEffect(() => {
    const onExpired = () => {
      clearAuthToken();
      setOverride({ user: null });
      router.refresh();
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [router]);

  // Access cookies last 15 minutes. If the server sees no user, try the refresh cookie once.
  useEffect(() => {
    let cancelled = false;
    userPromise.then(async (user) => {
      if (cancelled) return;
      if (user) {
        triedLoggedOutRefresh = false;
        return;
      }
      if (triedLoggedOutRefresh) return;
      triedLoggedOutRefresh = true;
      const token = await refreshAccessToken();
      if (cancelled || !token) return;
      try {
        const me = await getMe(clientApi());
        if (cancelled) return;
        triedLoggedOutRefresh = false;
        setOverride({ user: me });
        router.refresh();
      } catch {
        // Leave the new access cookie. The next request can try again.
      }
    });
    return () => {
      cancelled = true;
    };
  }, [userPromise, router]);

  const value = useMemo(
    () => ({ userPromise, override, login, logout, openLogin }),
    [userPromise, override, login, logout, openLogin],
  );

  return (
    <AuthContext value={value}>
      {children}
      <Dialog open={loginReason !== null} onOpenChange={(open) => !open && setLoginReason(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl">Welcome back</DialogTitle>
            <DialogDescription>{loginReason}</DialogDescription>
          </DialogHeader>
          <LoginForm onSuccess={() => setLoginReason(null)} onNavigate={() => setLoginReason(null)} />
        </DialogContent>
      </Dialog>
    </AuthContext>
  );
}

function useAuthContext() {
  const context = use(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

/** Login/logout actions. Does not suspend. */
export function useAuth() {
  const { login, logout, openLogin } = useAuthContext();
  return { login, logout, openLogin };
}

/** The logged-in user or null. Suspends until the session is known, so render it inside <Suspense>. */
export function useCurrentUser(): CurrentUser | null {
  const { override, userPromise } = useAuthContext();
  if (override) return override.user;
  return use(userPromise);
}
