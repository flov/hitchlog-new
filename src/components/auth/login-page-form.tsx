"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { safeNext } from "@/lib/safe-next";

/** The login form on /login: goes to `?next=` (or home) afterwards. */
export function LoginPageForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  return <LoginForm onSuccess={() => router.push(next)} />;
}
