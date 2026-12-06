import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { Flag } from "@/components/common/flag";
import { Pager } from "@/components/common/pager";
import { UserAvatar } from "@/components/common/user-avatar";
import { Leaderboards } from "@/components/profile/leaderboards";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchOverview, fetchUsers } from "@/lib/api/public";
import { formatNumber, pluralize } from "@/lib/format";
import type { User } from "@/lib/types";

export const metadata: Metadata = {
  title: "Hitchhikers",
  description:
    "The people behind the trips: who hitchhiked the furthest, who wrote the most stories, and everyone else.",
};

const profileHref = (username: string) => `/hitchhikers/${encodeURIComponent(username)}`;

export default function HitchhikersPage({ searchParams }: PageProps<"/hitchhikers">) {
  return (
    <>
      <header className="paper border-b">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold tracking-[0.18em] text-terracotta uppercase">The people</p>
          <h1 className="mt-2 text-5xl font-semibold sm:text-6xl">Hitchhikers</h1>
          <Suspense fallback={<Skeleton className="mt-4 h-6 w-96 max-w-full" />}>
            <Intro />
          </Suspense>
        </div>
      </header>
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6">
        <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
          <Leaderboards />
        </Suspense>
        <Suspense fallback={<DirectorySkeleton />}>
          {searchParams.then((query) => (
            <Directory page={Math.max(1, Number(query.page) || 1)} />
          ))}
        </Suspense>
      </div>
    </>
  );
}

async function Intro() {
  const overview = await fetchOverview();
  if (!overview) return null;
  const { hitchhikers, km, countries } = overview.totals;
  return (
    <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
      {formatNumber(hitchhikers)} people have logged {formatNumber(km)} km through {formatNumber(countries)} countries.
      Here is who went the furthest, who wrote the most, and everyone else.
    </p>
  );
}

async function Directory({ page }: { page: number }) {
  const data = await fetchUsers(page);
  const users = data?.users ?? [];
  return (
    <section id="all" aria-labelledby="all-hitchhikers" className="scroll-mt-24">
      <h2 id="all-hitchhikers" className="text-3xl font-semibold">
        Everyone, newest first
      </h2>
      {users.length ? (
        <>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {users.map((user) => (
              <li key={user.id}>
                <HitchhikerCard user={user} />
              </li>
            ))}
          </ul>
          <Pager
            page={page}
            totalPages={data?.total_pages ?? 1}
            href={(p) => `/hitchhikers?page=${p}#all`}
            className="mt-10"
          />
        </>
      ) : (
        <div className="mt-6">
          <EmptyState title="No hitchhikers on this page" />
        </div>
      )}
    </section>
  );
}

function HitchhikerCard({ user }: { user: User }) {
  const place = user.location.city || user.location.country;
  return (
    <Link
      href={profileHref(user.username)}
      className="flex h-full items-start gap-4 rounded-2xl border bg-card p-4 transition-colors hover:border-road"
    >
      <UserAvatar md5={user.md5_email} username={user.username} size={112} className="size-14 shrink-0" />
      <div className="min-w-0">
        <p className="truncate font-heading text-lg font-semibold">{user.username}</p>
        {place && (
          <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
            <Flag code={user.location.country_code} /> {place}
          </p>
        )}
        <p className="mt-2 font-mono text-sm tabular-nums">{formatNumber(user.hitchhiked_kms)} km</p>
        <p className="text-xs text-muted-foreground">
          {pluralize(user.number_of_trips, "trip")} · {pluralize(user.number_of_stories, "story", "stories")}
        </p>
      </div>
    </Link>
  );
}

function DirectorySkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 12 }, (_, i) => (
        <Skeleton key={i} className="h-28 rounded-2xl" />
      ))}
    </div>
  );
}
