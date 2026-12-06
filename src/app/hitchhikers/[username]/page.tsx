import { ArrowLeft, ExternalLink, Languages, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { Flag } from "@/components/common/flag";
import { Markdown } from "@/components/common/markdown";
import { Pager } from "@/components/common/pager";
import { UserAvatar } from "@/components/common/user-avatar";
import { ProfileActions } from "@/components/profile/profile-actions";
import { ProfileStats } from "@/components/profile/profile-stats";
import { StoryFeed } from "@/components/stories/story-feed";
import { TripTicket } from "@/components/trips/trip-ticket";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchPublicProfile, fetchRideFeed, fetchTrips } from "@/lib/api/public";
import { USER_GENDERS } from "@/lib/domain";
import { excerpt, formatNumber } from "@/lib/format";
import type { Profile, RideFeedQuery, User } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/hitchhikers/[username]">): Promise<Metadata> {
  const { username } = await params;
  const data = await fetchPublicProfile(decodeURIComponent(username));
  if (!data) return { title: "Hitchhiker not found" };
  const { profile } = data;
  return {
    title: profile.username,
    description:
      excerpt(profile.about_you, 160) ||
      `${profile.username} hitchhiked ${formatNumber(profile.hitchhiked_kms)} km in ${formatNumber(profile.number_of_trips)} trips.`,
  };
}

export default function HitchhikerPage({ params, searchParams }: PageProps<"/hitchhikers/[username]">) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      {Promise.all([params, searchParams]).then(([{ username }, query]) => (
        <ProfileView username={decodeURIComponent(username)} page={Math.max(1, Number(query.page) || 1)} />
      ))}
    </Suspense>
  );
}

async function ProfileView({ username, page }: { username: string; page: number }) {
  const data = await fetchPublicProfile(username);
  if (!data) notFound();
  const { user, profile, geomap } = data;

  return (
    <>
      <ProfileHeader user={user} profile={profile} />
      <div className="mx-auto max-w-7xl space-y-20 px-4 py-12 sm:px-6">
        <ProfileStats profile={profile} geomap={geomap} />
        <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
          <ProfileTrips profile={profile} page={page} />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
          <ProfileStories profile={profile} />
        </Suspense>
      </div>
    </>
  );
}

function ProfileHeader({ user, profile }: { user: User; profile: Profile }) {
  const gender = USER_GENDERS.find((g) => g.value === profile.gender)?.label;
  const place = profile.location.city || profile.location.country || profile.location.formatted_address;
  const since = user.created_at.slice(-4);
  const links = [
    profile.trustroots && { label: "Trustroots", href: `https://www.trustroots.org/profile/${profile.trustroots}` },
    profile.cs_user && { label: "Couchsurfing", href: `https://www.couchsurfing.com/people/${profile.cs_user}` },
    profile.be_welcome_user && {
      label: "BeWelcome",
      href: `https://www.bewelcome.org/members/${profile.be_welcome_user}`,
    },
  ].filter((link): link is { label: string; href: string } => !!link);

  return (
    <header className="paper border-b">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Link
          href="/hitchhikers"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> All hitchhikers
        </Link>
        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start">
          <UserAvatar md5={profile.md5_email} username={profile.username} size={192} className="size-24 sm:size-28" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold tracking-[0.18em] text-terracotta uppercase">
              Hitchhiker since {since}
            </p>
            <h1 className="mt-1 text-4xl font-semibold break-words sm:text-5xl">{profile.username}</h1>
            <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
              {(profile.age || gender) && (
                <li>{[profile.age && `${profile.age} years`, gender].filter(Boolean).join(" · ")}</li>
              )}
              {place && (
                <li className="flex items-center gap-1.5">
                  {profile.location.country_code ? (
                    <Flag code={profile.location.country_code} />
                  ) : (
                    <MapPin className="size-4" />
                  )}
                  {place}
                </li>
              )}
              {profile.languages && (
                <li className="flex items-center gap-1.5">
                  <Languages className="size-4" /> {profile.languages}
                </li>
              )}
            </ul>
            {profile.about_you && <Markdown className="mt-5 max-w-2xl text-lg">{profile.about_you}</Markdown>}
            {links.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-sm hover:border-road"
                    >
                      {link.label} <ExternalLink className="size-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Suspense>
            <ProfileActions userId={profile.id} username={profile.username} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function ProfileTrips({ profile, page }: { profile: Profile; page: number }) {
  const data = await fetchTrips({ user_id_eq: profile.id }, page);
  const trips = data?.trips ?? [];
  return (
    <section id="trips" aria-labelledby="profile-trips" className="scroll-mt-24">
      <h2 id="profile-trips" className="text-3xl font-semibold">
        Trips <span className="font-mono text-xl text-muted-foreground">{formatNumber(profile.number_of_trips)}</span>
      </h2>
      {trips.length ? (
        <>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip) => (
              <TripTicket key={trip.id} trip={trip} />
            ))}
          </div>
          <Pager
            page={page}
            totalPages={data?.total_pages ?? 1}
            href={(p) => `/hitchhikers/${encodeURIComponent(profile.username)}?page=${p}#trips`}
            className="mt-10"
          />
        </>
      ) : (
        <div className="mt-6">
          <EmptyState title="No trips yet">{profile.username} has not logged a trip so far.</EmptyState>
        </div>
      )}
    </section>
  );
}

async function ProfileStories({ profile }: { profile: Profile }) {
  if (!profile.number_of_stories) return null;
  const query: RideFeedQuery = { user: profile.username, story: true, sort: "newest", per: 6 };
  const feed = await fetchRideFeed({ ...query, page: 1 });
  if (!feed?.rides.length) return null;
  return (
    <section aria-labelledby="profile-stories">
      <h2 id="profile-stories" className="text-3xl font-semibold">
        Stories <span className="font-mono text-xl text-muted-foreground">{formatNumber(feed.total_count)}</span>
      </h2>
      <div className="mt-6">
        <StoryFeed initial={feed} query={query} />
      </div>
    </section>
  );
}

function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex gap-6">
        <Skeleton className="size-28 rounded-full" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-12 w-72" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-2xl" />
    </div>
  );
}
