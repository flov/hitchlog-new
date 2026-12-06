"use client";

import { AdvancedMarker, ControlPosition, Map, MapControl, useMap } from "@vis.gl/react-google-maps";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { MapsProvider, MapsUnavailable, hasMapsKey } from "@/components/maps/maps-provider";
import { boundsOf, isLatLng } from "@/components/maps/map-style";
import { RoutePath } from "@/components/maps/route-map";
import { Button } from "@/components/ui/button";
import { GOOGLE_MAP_ID } from "@/lib/config";
import { placeName } from "@/lib/format";
import type { LatLng, Trip } from "@/lib/types";
import { cn } from "@/lib/utils";

export type Area = [number, number, number, number];

type Props = {
  trips: Trip[];
  area?: Area;
  highlightedId: number | null;
  selectedId: number | null;
  onHighlight: (id: number | null) => void;
  onSelect: (id: number | null) => void;
  onSearchArea: (area: Area) => void;
  className?: string;
};

const startOf = (trip: Trip): LatLng => ({ lat: trip.origin.lat, lng: trip.origin.lng });
const hasStart = (trip: Trip) => Number.isFinite(trip.origin.lat) && Number.isFinite(trip.origin.lng);

/** Where the trips on this page started. Pick one to see its route. */
export function TripsMap({ className, ...props }: Props) {
  if (!hasMapsKey()) return <MapsUnavailable className={className} />;
  const starts = props.trips.filter(hasStart).map(startOf);
  const [south, west, north, east] = props.area ?? [];
  const defaultBounds = props.area
    ? { south: south!, west: west!, north: north!, east: east! }
    : starts.length
      ? boundsOf(starts)
      : { south: 35, west: -10, north: 60, east: 30 };
  return (
    <div className={cn("relative overflow-hidden rounded-2xl border bg-muted", className)}>
      <MapsProvider>
        <Map
          mapId={GOOGLE_MAP_ID}
          defaultBounds={defaultBounds}
          gestureHandling="greedy"
          disableDefaultUI
          zoomControl
          colorScheme="FOLLOW_SYSTEM"
          className="size-full"
          onClick={() => props.onSelect(null)}
        >
          <TripsLayer {...props} />
        </Map>
      </MapsProvider>
    </div>
  );
}

function TripsLayer({ trips, area, highlightedId, selectedId, onHighlight, onSelect, onSearchArea }: Props) {
  const map = useMap();
  const selected = trips.find((t) => t.id === selectedId);
  const [moved, setMoved] = useState(false);
  const baseline = useRef<string | null>(null);
  const tripsKey = trips.map((t) => t.id).join(",");

  // A new page or filter: fit the map to the new trips (unless the user searched an area).
  useEffect(() => {
    if (!map) return;
    const starts = trips.filter(hasStart).map(startOf);
    if (!area && starts.length) map.fitBounds(boundsOf(starts), 48);
    baseline.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refit only when the result set changes
  }, [map, tripsKey]);

  // Selecting a trip fits the map to its route; that move is not the user's.
  useEffect(() => {
    baseline.current = null;
  }, [selectedId]);

  // After the fit settles, remember the view; any later move offers "Search this area".
  useEffect(() => {
    if (!map) return;
    const listener = map.addListener("idle", () => {
      const bounds = map.getBounds()?.toUrlValue(2) ?? null;
      if (baseline.current === null) baseline.current = bounds;
      setMoved(bounds !== baseline.current);
    });
    return () => listener.remove();
  }, [map]);

  function searchArea() {
    const bounds = map?.getBounds();
    if (!bounds) return;
    const sw = bounds.getSouthWest();
    const ne = bounds.getNorthEast();
    baseline.current = bounds.toUrlValue(2);
    setMoved(false);
    onSearchArea([sw.lat(), Math.max(sw.lng(), -180), ne.lat(), Math.min(ne.lng(), 180)]);
  }

  return (
    <>
      {moved && (
        <MapControl position={ControlPosition.TOP_CENTER}>
          <Button onClick={searchArea} className="mt-3 rounded-full shadow-lg" size="lg">
            <Search /> Search this area
          </Button>
        </MapControl>
      )}
      {trips.filter(hasStart).map((trip) => {
        const active = trip.id === highlightedId || trip.id === selectedId;
        return (
          <AdvancedMarker
            key={trip.id}
            position={startOf(trip)}
            title={`${placeName(trip.origin)} → ${placeName(trip.destination)}`}
            zIndex={active ? 100 : 1}
            onClick={() => onSelect(trip.id === selectedId ? null : trip.id)}
            onMouseEnter={() => onHighlight(trip.id)}
            onMouseLeave={() => onHighlight(null)}
          >
            <span
              className={cn(
                "block rounded-full border-[3px] shadow-md transition-all",
                active ? "size-6 border-[#34302b] bg-[#f2c230]" : "size-4 border-white bg-[#34302b]",
              )}
            />
          </AdvancedMarker>
        );
      })}
      {selected && (
        <>
          <RoutePath
            start={isLatLng(selected.route?.origin) ? selected.route.origin : startOf(selected)}
            end={
              isLatLng(selected.route?.destination)
                ? selected.route.destination
                : { lat: selected.destination.lat, lng: selected.destination.lng }
            }
            waypoints={(selected.route?.waypoints ?? []).map((w) => w.location).filter(isLatLng)}
            encoded={selected.route?.overview_polyline}
          />
          <AdvancedMarker position={{ lat: selected.destination.lat, lng: selected.destination.lng }} zIndex={101}>
            <span className="grid size-7 rotate-45 place-items-center rounded-md border-2 border-[#34302b] bg-[#f2c230] shadow-md">
              <span className="block size-2 -rotate-45 rounded-full bg-[#34302b]" />
            </span>
          </AdvancedMarker>
        </>
      )}
    </>
  );
}
