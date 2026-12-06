import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { Pager } from "@/components/common/pager";
import { TripFiltersBar } from "@/components/trips/trip-filters";
import { TripsExplorer } from "@/components/trips/trips-explorer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchCountries, fetchTags, fetchTrips } from "@/lib/api/public";
import { countryName } from "@/lib/geo/countries";
import { type TripFilters, tripFiltersFromParams, tripParams, tripQuery } from "@/lib/trip-query";

export const metadata: Metadata = {
  title: "Explore trips",
  description: "Browse hitchhiking trips on a map: where people started, the routes they took and the rides they got.",
};

export default function TripsPage({ searchParams }: PageProps<"/trips">) {
  const filters = searchParams.then(tripFiltersFromParams);
  return (
    <>
      <header className="paper border-b">
        <div className="mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6">
          <p className="text-xs font-semibold tracking-[0.18em] text-terracotta uppercase">The logbook</p>
          <h1 className="mt-2 text-4xl font-semibold sm:text-6xl">Explore trips</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Every trip someone hitchhiked and logged. Filter by country or kind of ride, or move the map and search that
            area.
          </p>
          <div className="mt-8">
            <Suspense fallback={<Skeleton className="h-9" />}>
              {filters.then((f) => (
                <Filters filters={f} />
              ))}
            </Suspense>
          </div>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Suspense fallback={<ResultsSkeleton />}>
          {filters.then((f) => (
            <Results filters={f} />
          ))}
        </Suspense>
      </section>
    </>
  );
}

async function Filters({ filters }: { filters: TripFilters }) {
  const [tags, countries] = await Promise.all([fetchTags(40), fetchCountries()]);
  const codes = (countries ?? [])
    .filter((code) => /^[A-Z]{2}$/.test(code))
    .sort((a, b) => countryName(a).localeCompare(countryName(b)));
  return <TripFiltersBar filters={filters} tags={tags ?? []} countries={codes} />;
}

async function Results({ filters }: { filters: TripFilters }) {
  const result = await fetchTrips(tripQuery(filters), filters.page);
  if (!result) {
    return <EmptyState title="Roadblock">We could not reach the API. Try again in a minute.</EmptyState>;
  }
  if (!result.trips.length) {
    return (
      <EmptyState
        title="No trips on this road"
        action={
          <Button asChild variant="outline">
            <Link href="/trips">Show all trips</Link>
          </Button>
        }
      >
        Nobody has logged a trip with these filters{filters.area ? " in this area" : ""} yet.
      </EmptyState>
    );
  }
  const href = (page: number) => {
    const params = tripParams(filters, page).toString();
    return params ? `/trips?${params}` : "/trips";
  };
  return (
    <TripsExplorer
      key={href(filters.page)}
      trips={result.trips}
      filters={filters}
      pager={<Pager page={filters.page} totalPages={result.total_pages} href={href} />}
    />
  );
}

function ResultsSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-48" />
        ))}
      </div>
      <Skeleton className="hidden h-[calc(100vh-7rem)] lg:block" />
    </div>
  );
}
