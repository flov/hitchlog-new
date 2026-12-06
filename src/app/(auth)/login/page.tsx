import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginPageForm } from "@/components/auth/login-page-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold">Welcome back</h1>
      <p className="mt-2 mb-7 text-muted-foreground">Log in to log trips, like rides and leave comments.</p>
      <Suspense>
        <LoginPageForm />
      </Suspense>
    </>
  );
}
