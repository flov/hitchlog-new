import type { Metadata } from "next";

import { GoogleOnboardingForm } from "@/components/auth/google-onboarding-form";

export const metadata: Metadata = { title: "Choose a username" };

export default function OnboardingPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold">Choose a username</h1>
      <p className="mt-2 mb-7 text-muted-foreground">
        Your Google account is new here. Pick the name other hitchhikers will see.
      </p>
      <GoogleOnboardingForm />
    </>
  );
}
