"use client";

import { CircleCheck, CircleX, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, createApi } from "@/lib/api/http";
import { confirmAccount, resendConfirmation } from "@/lib/api/endpoints/users";

type State = { status: "confirming" } | { status: "confirmed" } | { status: "failed"; message: string };

/** Confirms the account from the email link on load; offers a new link if that fails. */
export function ConfirmAccount() {
  const token = useSearchParams().get("token");
  const [state, setState] = useState<State>(
    token ? { status: "confirming" } : { status: "failed", message: "This link has no confirmation token." },
  );
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    confirmAccount(createApi(), token)
      .then(() => setState({ status: "confirmed" }))
      .catch((error) => {
        const already = error instanceof ApiError && /already confirmed/i.test(error.message);
        setState(
          already
            ? { status: "confirmed" }
            : { status: "failed", message: "This confirmation link is invalid or has expired." },
        );
      });
  }, [token]);

  if (state.status === "confirming") {
    return (
      <p className="flex items-center gap-2 text-muted-foreground" role="status">
        <Loader2 className="size-4 animate-spin" /> Confirming your account…
      </p>
    );
  }

  if (state.status === "confirmed") {
    return (
      <div role="status">
        <CircleCheck className="size-10 text-sign" aria-hidden />
        <p className="mt-4 text-lg">Your account is confirmed. Welcome to the road!</p>
        <Button asChild size="lg" className="mt-6">
          <Link href="/login?next=/trips/new">Log in and log your first trip</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <p className="flex items-start gap-2 text-destructive" role="alert">
        <CircleX className="mt-0.5 size-5 shrink-0" aria-hidden /> {state.message}
      </p>
      <ResendForm />
    </div>
  );
}

function ResendForm() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      await resendConfirmation(createApi(), email);
      toast.success("If that account still needs confirming, a new link is on its way.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not send the email.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-3">
      <label htmlFor="resend-email" className="text-sm font-medium">
        Get a new confirmation link
      </label>
      <div className="flex gap-2">
        <Input
          id="resend-email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="submit" disabled={pending || !email}>
          Send
        </Button>
      </div>
    </form>
  );
}
