"use client";

import { Map, Polyline, useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import { useEffect, useMemo, useState } from "react";

import { EndpointMarker } from "@/components/maps/endpoint-marker";
import { MapsProvider, MapsUnavailable, hasMapsKey } from "@/components/maps/maps-provider";
import { boundsOf, isLatLng, markingPolyline, roadPolyline } from "@/components/maps/map-style";
import { GOOGLE_MAP_ID } from "@/lib/config";
import { osrmRoute } from "@/lib/geo/osrm";
import type { LatLng, TripRoute } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = {
  origin: LatLng;
  destination: LatLng;
  route: TripRoute | null;
  className?: string;
  /** Allow scroll-zoom (otherwise ctrl/cmd + scroll). */
  interactive?: boolean;
};

/**
 * Read-only route of a trip. Uses the saved Google polyline when there is one
 * (no API cost); legacy trips are drawn with OSRM through their saved waypoints.
 */
export function RouteMap({ origin, destination, route, className, interactive = false }: Props) {
  const start = isLatLng(route?.origin) ? route.origin : origin;
  const end = isLatLng(route?.destination) ? route.destination : destination;
  const waypoints = useMemo(() => (route?.waypoints ?? []).map((w) => w.location).filter(isLatLng), [route?.waypoints]);

  if (!hasMapsKey()) return <MapsUnavailable className={className} />;

  return (
    <div className={cn("overflow-hidden rounded-2xl border bg-muted", className)}>
      <MapsProvider>
        <Map
          mapId={GOOGLE_MAP_ID}
          defaultBounds={boundsOf([start, end, ...waypoints])}
          gestureHandling={interactive ? "greedy" : "cooperative"}
          disableDefaultUI
          zoomControl
          colorScheme="FOLLOW_SYSTEM"
          className="size-full"
        >
          <RoutePath start={start} end={end} waypoints={waypoints} encoded={route?.overview_polyline} />
          <EndpointMarker position={start} kind="start" title="Start" />
          <EndpointMarker position={end} kind="end" title="Destination" />
        </Map>
      </MapsProvider>
    </div>
  );
}

export function RoutePath({
  start,
  end,
  waypoints = [],
  encoded,
  fit = true,
}: {
  start: LatLng;
  end: LatLng;
  waypoints?: LatLng[];
  encoded?: string;
  fit?: boolean;
}) {
  const map = useMap();
  const geometry = useMapsLibrary("geometry");
  const [path, setPath] = useState<LatLng[] | null>(null);
  const key = JSON.stringify([start, end, waypoints, encoded]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (encoded) {
        if (!geometry) return; // wait for the library
        setPath(geometry.encoding.decodePath(encoded).map((p) => p.toJSON()));
        return;
      }
      const osrm = await osrmRoute([start, ...waypoints, end]);
      if (!cancelled) setPath(osrm ?? [start, end]);
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` covers the inputs
  }, [key, geometry]);

  useEffect(() => {
    if (!map || !path || !fit || path.length < 2) return;
    const bounds = new google.maps.LatLngBounds();
    path.forEach((p) => bounds.extend(p));
    map.fitBounds(bounds, 40);
  }, [map, path, fit]);

  if (!path) return null;
  return (
    <>
      <Polyline path={path} {...roadPolyline} />
      <Polyline path={path} {...markingPolyline()} />
    </>
  );
}
