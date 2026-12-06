"use client";

import { Map, useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import { useEffect, useMemo, useRef, useState } from "react";

import { EndpointMarker } from "@/components/maps/endpoint-marker";
import { MapsProvider, MapsUnavailable, hasMapsKey } from "@/components/maps/maps-provider";
import { ROAD_COLOR } from "@/components/maps/map-style";
import { GOOGLE_MAP_ID } from "@/lib/config";
import { countryDistancesFromDirections } from "@/lib/geo/country-distances";
import type { CountryDistance, LatLng, TripRoute } from "@/lib/types";
import { cn } from "@/lib/utils";

export type RouteResult = {
  /** metres */
  distance: number;
  /** seconds; 0 when Google found no driving route */
  google_duration: number;
  country_distances: CountryDistance[];
  route: TripRoute;
  /** false when Google found no driving route (straight line fallback) */
  found: boolean;
};

type Props = {
  origin: LatLng | null;
  destination: LatLng | null;
  /** Country of the origin, used when Google finds no route. */
  fallbackCountry?: { country: string; country_code: string };
  /** Waypoints of a saved route, used for the first route only (edit mode). */
  initialWaypoints?: LatLng[];
  /** Change it to drop the dragged waypoints and show the direct route again. */
  resetKey?: number;
  defaultCenter?: LatLng;
  defaultZoom?: number;
  onChange: (result: RouteResult | null) => void;
  /** The user dragged the start or end marker to a new place. */
  onEndpointMoved?: (which: "origin" | "destination", position: LatLng) => void;
  onError?: (message: string | null) => void;
  className?: string;
};

/**
 * Google driving route between two places that the user can drag onto the
 * roads they actually hitchhiked. Every change reports distance, duration,
 * km per country and the route (request + encoded polyline) to save.
 */
export function RouteEditor({ className, defaultCenter, defaultZoom, ...props }: Props) {
  if (!hasMapsKey()) return <MapsUnavailable className={className} />;
  return (
    <div className={cn("relative overflow-hidden rounded-2xl border bg-muted", className)}>
      <MapsProvider>
        <Map
          mapId={GOOGLE_MAP_ID}
          defaultCenter={defaultCenter ?? { lat: 48, lng: 12 }}
          defaultZoom={defaultZoom ?? 4}
          gestureHandling="greedy"
          disableDefaultUI
          zoomControl
          fullscreenControl
          colorScheme="FOLLOW_SYSTEM"
          className="size-full"
        >
          <DirectionsLayer {...props} />
        </Map>
      </MapsProvider>
    </div>
  );
}

function toLiteral(value: unknown): LatLng | null {
  if (!value || typeof value !== "object") return null;
  const v = value as { lat: unknown; lng: unknown; location?: unknown };
  if (typeof v.lat === "function" && typeof v.lng === "function") {
    return { lat: (v.lat as () => number)(), lng: (v.lng as () => number)() };
  }
  if (typeof v.lat === "number" && typeof v.lng === "number") return { lat: v.lat, lng: v.lng };
  if (v.location) return toLiteral(v.location);
  return null;
}

const samePoint = (a: LatLng | null, b: LatLng | null) =>
  !!a && !!b && Math.abs(a.lat - b.lat) < 1e-6 && Math.abs(a.lng - b.lng) < 1e-6;

const round = (p: LatLng): LatLng => ({
  lat: +p.lat.toFixed(6),
  lng: +p.lng.toFixed(6),
});

function DirectionsLayer({
  origin,
  destination,
  fallbackCountry,
  initialWaypoints,
  resetKey = 0,
  onChange,
  onEndpointMoved,
  onError,
}: Omit<Props, "className" | "defaultCenter" | "defaultZoom">) {
  const map = useMap();
  const routesLibrary = useMapsLibrary("routes");
  const geometry = useMapsLibrary("geometry");
  const service = useMemo(() => (routesLibrary ? new routesLibrary.DirectionsService() : null), [routesLibrary]);
  const renderer = useMemo(
    () =>
      routesLibrary
        ? new routesLibrary.DirectionsRenderer({
            draggable: true,
            polylineOptions: { strokeColor: ROAD_COLOR, strokeOpacity: 0.85, strokeWeight: 6 },
          })
        : null,
    [routesLibrary],
  );
  const [routed, setRouted] = useState(false);
  const hasRoute = routed && !!origin && !!destination;

  // Latest props for the renderer's event listener.
  const latest = useRef({ origin, destination, onChange, onEndpointMoved });
  useEffect(() => {
    latest.current = { origin, destination, onChange, onEndpointMoved };
  });
  const initialWaypointsRef = useRef(initialWaypoints);
  const lastResetKey = useRef(resetKey);

  useEffect(() => {
    if (!renderer || !map) return;
    renderer.setMap(map);
    const listener = renderer.addListener("directions_changed", () => {
      const result = renderer.getDirections();
      if (!result?.routes[0]) return;
      const { origin: o, destination: d, onChange: report, onEndpointMoved: moved } = latest.current;

      // Did the user drag the A or B marker?
      const requested = result.request as google.maps.DirectionsRequest | undefined;
      const requestedOrigin = toLiteral(requested?.origin);
      const requestedDestination = toLiteral(requested?.destination);
      if (requestedOrigin && o && !samePoint(requestedOrigin, o)) moved?.("origin", requestedOrigin);
      if (requestedDestination && d && !samePoint(requestedDestination, d))
        moved?.("destination", requestedDestination);

      const route = result.routes[0];
      const legs = route.legs;
      const viaWaypoints = (requested?.waypoints ?? [])
        .map((w) => toLiteral(w.location))
        .filter((p): p is LatLng => !!p);
      const waypoints = viaWaypoints.length
        ? viaWaypoints
        : legs.flatMap((leg) => (leg.via_waypoints ?? []).map((p) => p.toJSON()));

      report({
        distance: legs.reduce((sum, leg) => sum + (leg.distance?.value ?? 0), 0),
        google_duration: legs.reduce((sum, leg) => sum + (leg.duration?.value ?? 0), 0),
        country_distances: countryDistancesFromDirections(
          result as unknown as Parameters<typeof countryDistancesFromDirections>[0],
        ),
        route: {
          origin: round(requestedOrigin ?? legs[0].start_location.toJSON()),
          destination: round(requestedDestination ?? legs[legs.length - 1].end_location.toJSON()),
          travelMode: "DRIVING",
          waypoints: waypoints.map((location) => ({
            location: round(location),
            stopover: false,
          })),
          overview_polyline: route.overview_polyline,
        },
        found: true,
      });
    });

    return () => {
      listener.remove();
      renderer.setMap(null);
    };
  }, [renderer, map]);

  useEffect(() => {
    if (!service || !renderer) return;
    if (!origin || !destination) {
      renderer.set("directions", null);
      return;
    }

    const reset = lastResetKey.current !== resetKey;
    lastResetKey.current = resetKey;
    // The route already ends where the user dragged the marker: nothing to do.
    const current = renderer.getDirections()?.request as google.maps.DirectionsRequest | undefined;
    if (
      !reset &&
      current &&
      samePoint(toLiteral(current.origin), origin) &&
      samePoint(toLiteral(current.destination), destination)
    ) {
      return;
    }

    if (reset) initialWaypointsRef.current = undefined;
    // Consumed only once a route is drawn: a cancelled first run (Strict Mode, new
    // service/renderer) must not lose the saved detour.
    const waypoints = initialWaypointsRef.current ?? [];
    let cancelled = false;

    service
      .route({
        origin,
        destination,
        waypoints: waypoints.map((location) => ({ location, stopover: false })),
        travelMode: google.maps.TravelMode.DRIVING,
      })
      .then((result) => {
        if (cancelled) return;
        initialWaypointsRef.current = undefined;
        onError?.(null);
        setRouted(true);
        renderer.setDirections(result);
      })
      .catch((error: { code?: string }) => {
        if (cancelled) return;
        initialWaypointsRef.current = undefined;
        renderer.set("directions", null);
        setRouted(false);
        const denied = error?.code === "REQUEST_DENIED";
        onError?.(
          denied
            ? "Google Maps refused the directions request. Is the Directions API enabled for this key?"
            : "Google found no driving route between these places, so we use the straight line.",
        );
        const distance = geometry ? Math.round(geometry.spherical.computeDistanceBetween(origin, destination)) : 0;
        onChange({
          distance,
          google_duration: 0,
          country_distances: fallbackCountry?.country ? [{ ...fallbackCountry, distance }] : [],
          route: {
            origin: round(origin),
            destination: round(destination),
            travelMode: "DRIVING",
            waypoints: [],
          },
          found: false,
        });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-route only when the endpoints or reset change
  }, [service, renderer, origin?.lat, origin?.lng, destination?.lat, destination?.lng, resetKey]);

  // Before both places are chosen, show and centre the one we have.
  useEffect(() => {
    if (!map || hasRoute) return;
    const point = destination ?? origin;
    if (point) {
      map.panTo(point);
      if ((map.getZoom() ?? 0) < 8) map.setZoom(9);
    }
  }, [map, origin, destination, hasRoute]);

  if (hasRoute) return null;
  return (
    <>
      {origin && <EndpointMarker position={origin} kind="start" />}
      {destination && <EndpointMarker position={destination} kind="end" />}
    </>
  );
}
