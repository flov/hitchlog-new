import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { UserAvatar } from "@/components/common/user-avatar";
import { MessageForm } from "@/components/profile/message-form";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchPublicProfile } from "@/lib/api/public";
import { getCurrentUser } from "@/lib/api/server";

export const metadata: Metadata = { title: "Send a message", robots: { index: false } };

export default function SendMessagePage({ params }: PageProps<"/hitchhikers/[username]/send_message">) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
        {params.then(({ username }) => (
          <SendMessage username={decodeURIComponent(username)} />
        ))}
      </Suspense>
    </div>
  );
}

async function SendMessage({ username }: { username: string }) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/hitchhikers/${username}/send_message`)}`);
  const data = await fetchPublicProfile(username);
  if (!data) notFound();
  const { profile } = data;
  const profileHref = `/hitchhikers/${encodeURIComponent(profile.username)}`;

  return (
    <>
      <Link
        href={profileHref}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> {profile.username}
      </Link>
      <div className="mt-6 flex items-center gap-4">
        <UserAvatar md5={profile.md5_email} username={profile.username} size={128} className="size-16" />
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-terracotta uppercase">Send a message</p>
          <h1 className="text-3xl font-semibold sm:text-4xl">Write to {profile.username}</h1>
        </div>
      </div>
      <div className="mt-8">
        {profile.id === user.id ? (
          <p className="rounded-2xl border border-dashed p-6 text-muted-foreground">
            This is your own profile. Messages are for reaching other hitchhikers.
          </p>
        ) : (
          <MessageForm username={profile.username} />
        )}
      </div>
    </>
  );
}
