"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { useAuth } from "@/components/auth/auth-provider";
import { signInWithGoogle } from "@/lib/api/endpoints/users";
import { ApiError, createApi } from "@/lib/api/http";
import { GOOGLE_CLIENT_ID } from "@/lib/config";
import { saveGoogleSignup } from "@/lib/google-signup";

type CredentialResponse = { credential?: string };

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: { client_id: string; callback: (response: CredentialResponse) => void }) => void;
          renderButton: (parent: HTMLElement, options: Record<string, string | number>) => void;
        };
      };
    };
  }
}

export function GoogleSignIn({
  onSignedIn,
  onNavigate,
}: {
  onSignedIn?: () => void;
  /** Close a login dialog before navigating to onboarding. */
  onNavigate?: () => void;
}) {
  if (!GOOGLE_CLIENT_ID) return null;
  return <GoogleButton onSignedIn={onSignedIn} onNavigate={onNavigate} />;
}

function GoogleButton({ onSignedIn, onNavigate }: { onSignedIn?: () => void; onNavigate?: () => void }) {
  const router = useRouter();
  const { login } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const onCredential = useRef<(credential: string) => void>(() => {});
  const [scriptReady, setScriptReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    onCredential.current = async (credential: string) => {
      setError(null);
      setPending(true);
      try {
        const result = await signInWithGoogle(createApi(), credential);
        if (result.needsUsername) {
          saveGoogleSignup({
            signup_token: result.draft.signup_token,
            suggested_username: result.draft.suggested_username,
            email: result.draft.email,
            name: result.draft.name,
          });
          onNavigate?.();
          router.push("/onboarding");
          return;
        }
        if (!result.token) throw new ApiError(500, ["The API did not return a session token."]);
        const user = await login(result.token);
        toast.success(`Welcome back, ${user.username}!`);
        if (onSignedIn) onSignedIn();
        else router.push("/");
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Could not sign in with Google.");
      } finally {
        setPending(false);
      }
    };
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!scriptReady || !el || !window.google?.accounts?.id) return;
    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (response) => {
        if (response.credential) void onCredential.current(response.credential);
      },
    });
    el.replaceChildren();
    const width = Math.min(Math.max(el.clientWidth || 320, 200), 400);
    window.google.accounts.id.renderButton(el, {
      theme: "outline",
      size: "large",
      width,
      text: "continue_with",
      shape: "rectangular",
    });
  }, [scriptReady]);

  return (
    <div className="flex flex-col gap-6">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
        onError={() => setError("Google sign-in could not be loaded.")}
      />
      <div ref={containerRef} className="flex min-h-10 justify-center" />
      {pending && <p className="text-center text-sm text-muted-foreground">Signing in with Google…</p>}
      {error && (
        <div role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      <div className="flex items-center gap-3 text-xs tracking-wider text-muted-foreground uppercase">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}
