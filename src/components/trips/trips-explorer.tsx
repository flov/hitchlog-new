"use client";

import { List, Map as MapIcon, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { type Area, TripsMap } from "@/components/maps/trips-map";
import { TripTicket } from "@/components/trips/trip-ticket";
import { Button } from "@/components/ui/button";
import { formatDistance, placeName } from "@/lib/format";
import { type TripFilters, tripParams } from "@/lib/trip-query";
import type { Trip } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Trip list beside a map of where they started. On phones, a list/map switch. */
export function TripsExplorer({ trips, filters, pager }: { trips: Trip[]; filters: TripFilters; pager: ReactNode }) {
  const router = useRouter();
  const [view, setView] = useState<"list" | "map">("list");
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = trips.find((t) => t.id === selectedId);

  function searchArea(area: Area) {
    router.push(`/trips?${tripParams({ ...filters, area })}`, { scroll: false });
  }

  function select(id: number | null) {
    setSelectedId(id);
    if (id) document.getElementById(`trip-${id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  return (
    <div>
      <div className="mb-4 inline-flex rounded-lg border bg-card p-1 lg:hidden" role="group" aria-label="View">
        <Button size="sm" variant={view === "list" ? "secondary" : "ghost"} onClick={() => setView("list")}>
          <List /> List
        </Button>
        <Button size="sm" variant={view === "map" ? "secondary" : "ghost"} onClick={() => setView("map")}>
          <MapIcon /> Map
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div className={cn(view === "map" && "hidden lg:block")}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {trips.map((trip) => (
              <li key={trip.id} id={`trip-${trip.id}`} className="scroll-mt-24">
                <TripTicket
                  trip={trip}
                  highlighted={trip.id === highlightedId || trip.id === selectedId}
                  onHover={setHighlightedId}
                  className="h-full"
                />
              </li>
            ))}
          </ul>
          <div className="mt-10">{pager}</div>
        </div>

        <div className={cn("relative lg:sticky lg:top-20 lg:self-start", view === "list" && "hidden lg:block")}>
          <TripsMap
            trips={trips}
            area={filters.area}
            highlightedId={highlightedId}
            selectedId={selectedId}
            onHighlight={setHighlightedId}
            onSelect={select}
            onSearchArea={searchArea}
            className="h-[70vh] lg:h-[calc(100vh-7rem)]"
          />
          {selected && (
            <div className="absolute right-16 bottom-8 left-3 flex items-center gap-3 rounded-xl border bg-card p-3 shadow-lg">
              <div className="min-w-0 flex-1">
                <p className="truncate font-heading font-semibold">
                  {placeName(selected.origin)} → {placeName(selected.destination)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDistance(selected.distance)} · {selected.rides.length} rides · by {selected.user.username}
                </p>
              </div>
              <Button size="sm" asChild>
                <Link href={`/trips/${selected.to_param}`}>Open</Link>
              </Button>
              <Button size="icon-sm" variant="ghost" onClick={() => setSelectedId(null)} aria-label="Close">
                <X />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
