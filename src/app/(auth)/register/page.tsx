import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Sign up" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold">Join the logbook</h1>
      <p className="mt-2 mb-7 text-muted-foreground">
        Log your trips, tell the stories of your rides and see your own hitchhiking statistics.
      </p>
      <RegisterForm />
    </>
  );
}
