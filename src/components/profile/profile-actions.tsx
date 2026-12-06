"use client";

import { Mail, Pencil, Plus } from "lucide-react";
import Link from "next/link";

import { useCurrentUser } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";

/** "Edit profile" for the owner, "Send a message" for everyone else. Render inside <Suspense>. */
export function ProfileActions({ userId, username }: { userId: number; username: string }) {
  const user = useCurrentUser();
  if (user?.id === userId) {
    return (
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href="/settings/profile">
            <Pencil /> Edit profile
          </Link>
        </Button>
        <Button asChild>
          <Link href="/trips/new">
            <Plus /> Log a trip
          </Link>
        </Button>
      </div>
    );
  }
  return (
    <Button asChild>
      <Link href={`/hitchhikers/${encodeURIComponent(username)}/send_message`}>
        <Mail /> Send a message
      </Link>
    </Button>
  );
}
