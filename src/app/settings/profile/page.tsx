import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AvatarPicker } from "@/components/profile/avatar-picker";
import { DeleteAccount } from "@/components/profile/delete-account";
import { ProfileForm } from "@/components/profile/profile-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/api/server";

export const metadata: Metadata = { title: "Edit profile", robots: { index: false } };

export default function ProfileSettingsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Suspense fallback={<SettingsSkeleton />}>
        <Settings />
      </Suspense>
    </div>
  );
}

async function Settings() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/settings/profile");
  return (
    <>
      <Link
        href={`/hitchhikers/${encodeURIComponent(user.username)}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Your profile
      </Link>
      <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">Edit profile</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        What other hitchhikers see about you. Your email address is never shown.
      </p>
      <div className="mt-8">
        <AvatarPicker user={user} />
      </div>
      <div className="mt-6">
        <ProfileForm user={user} />
      </div>
      <div className="mt-12">
        <DeleteAccount username={user.username} />
      </div>
    </>
  );
}

function SettingsSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-12 w-64" />
      <Skeleton className="h-64 rounded-2xl" />
      <Skeleton className="h-56 rounded-2xl" />
      <Skeleton className="h-32 rounded-2xl" />
    </div>
  );
}
