import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { OnThisDay } from "@/components/stories/on-this-day";
import { StoryFeed } from "@/components/stories/story-feed";
import { StoryFilters } from "@/components/stories/story-filters";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchCountries, fetchRideFeed, fetchRideFeedUncached, fetchTags } from "@/lib/api/public";
import { countryName } from "@/lib/geo/countries";
import { storyParams, storyQueryFromParams } from "@/lib/story-query";
import type { RideFeedQuery } from "@/lib/types";

export const metadata: Metadata = {
  title: "Stories from the road",
  description: "Thousands of hitchhiking stories: the drivers, the waits, the trucks and the lucky breaks.",
};

const PER_PAGE = 12;

export default function StoriesPage({ searchParams }: PageProps<"/stories">) {
  return (
    <>
      <header className="paper border-b">
        <div className="mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6">
          <p className="text-xs font-semibold tracking-[0.18em] text-terracotta uppercase">From the roadside</p>
          <h1 className="mt-2 text-4xl font-semibold sm:text-6xl">Stories from the road</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Who stopped, how long you stood there, and what happened next. Written by hitchhikers, for anyone with a
            thumb and some time.
          </p>
          <div className="mt-8">
            <Suspense fallback={<Skeleton className="h-20" />}>
              {searchParams.then((params) => (
                <Filters query={storyQueryFromParams(params)} />
              ))}
            </Suspense>
          </div>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Suspense fallback={<FeedSkeleton />}>
          {searchParams.then((params) => (
            <Results params={params} />
          ))}
        </Suspense>
      </section>
    </>
  );
}

async function Filters({ query }: { query: RideFeedQuery }) {
  const [tags, countries] = await Promise.all([fetchTags(40), fetchCountries()]);
  const codes = (countries ?? [])
    .filter((code) => /^[A-Z]{2}$/.test(code))
    .sort((a, b) => countryName(a).localeCompare(countryName(b)));
  return <StoryFilters query={query} tags={tags ?? []} countries={codes} />;
}

async function Results({ params }: { params: Record<string, string | string[] | undefined> }) {
  await connection(); // a new mix (and today's date) per request
  const parsed = storyQueryFromParams(params);
  // The default mix gets a new seed on every visit; "Load more" keeps it through `query`.
  const freshMix = parsed.sort === "mix" && !parsed.seed;
  const query = freshMix ? { ...parsed, seed: crypto.randomUUID().slice(0, 8) } : parsed;
  const feed = freshMix
    ? await fetchRideFeedUncached({ ...query, page: 1, per: PER_PAGE })
    : await fetchRideFeed({ ...query, page: 1, per: PER_PAGE });
  if (!feed) {
    return (
      <EmptyState title="The stories are stuck in traffic">
        We could not reach the API. Try again in a minute.
      </EmptyState>
    );
  }
  if (!feed.rides.length) {
    return (
      <EmptyState
        title="No stories on this road yet"
        action={
          <Button asChild variant="outline">
            <Link href="/stories">Show all stories</Link>
          </Button>
        }
      >
        Nobody has written a story with these filters. Try fewer filters, or log a trip and be the first.
      </EmptyState>
    );
  }
  const defaultView = storyParams({ ...parsed, seed: undefined }).toString() === "";
  return (
    <>
      {defaultView && <OnThisDay date={new Date().toISOString().slice(0, 10)} />}
      <StoryFeed key={JSON.stringify(query)} initial={feed} query={query} />
    </>
  );
}

function FeedSkeleton() {
  return (
    <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 [&>*]:mb-6">
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className={i % 2 ? "h-72" : "h-96"} />
      ))}
    </div>
  );
}
