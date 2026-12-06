"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { ArrowDownUp, ArrowRight, Info, Loader2, Minus, Plus, RotateCcw, User, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { tripChanged } from "@/app/actions";
import { Flag } from "@/components/common/flag";
import { PlaceAutocomplete } from "@/components/maps/place-autocomplete";
import { RouteEditor, type RouteResult } from "@/components/maps/route-editor";
import { DateTimeField } from "@/components/trips/date-time-field";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel, FieldSet, FieldLegend } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { clientApi } from "@/lib/api/client";
import { type TripPayload, createTrip, updateTrip } from "@/lib/api/endpoints/trips";
import { ApiError } from "@/lib/api/http";
import { MAX_RIDES, TRAVELLING_WITH } from "@/lib/domain";
import { formatDistance, formatMinutes, toWallClock } from "@/lib/format";
import { straightDistance } from "@/lib/geo/distance";
import { reverseGeocode } from "@/lib/geo/osm";
import type { LatLng, Place, Trip, TripLocation } from "@/lib/types";
import { cn } from "@/lib/utils";

const placeSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  name: z.string(),
  city: z.string(),
  country: z.string(),
  country_code: z.string(),
  formatted_address: z.string(),
  place_id: z.string(),
});

const WALL_CLOCK = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

const schema = z
  .object({
    origin: placeSchema.nullable(),
    destination: placeSchema.nullable(),
    departure: z.string(),
    arrival: z.string(),
    travelling_with: z.number().int().min(0).max(10),
    number_of_rides: z.number().int().min(1).max(MAX_RIDES),
  })
  .superRefine((v, ctx) => {
    const now = format(new Date(), "yyyy-MM-dd'T'HH:mm");
    if (!v.origin) ctx.addIssue({ code: "custom", path: ["origin"], message: "Where did you start?" });
    if (!v.destination) ctx.addIssue({ code: "custom", path: ["destination"], message: "Where did you end up?" });
    if (!WALL_CLOCK.test(v.departure)) {
      ctx.addIssue({ code: "custom", path: ["departure"], message: "When did you set off?" });
    } else if (v.departure > now) {
      ctx.addIssue({
        code: "custom",
        path: ["departure"],
        message: "That is in the future. Log trips once you made them.",
      });
    }
    if (!WALL_CLOCK.test(v.arrival)) {
      ctx.addIssue({ code: "custom", path: ["arrival"], message: "When did you arrive?" });
    } else if (WALL_CLOCK.test(v.departure) && v.arrival < v.departure) {
      ctx.addIssue({ code: "custom", path: ["arrival"], message: "You arrived before you set off?" });
    } else if (v.arrival > now) {
      ctx.addIssue({ code: "custom", path: ["arrival"], message: "That is in the future." });
    }
  });

type Values = z.infer<typeof schema>;

export function placeFromLocation(location: TripLocation): Place {
  const name = location.city || location.sanitized_address || location.name || "";
  return {
    lat: location.lat,
    lng: location.lng,
    name,
    city: location.city ?? "",
    country: location.country ?? "",
    country_code: (location.country_code ?? "").toUpperCase(),
    formatted_address: location.name ?? name,
    place_id: location.place_id ?? `${location.lat},${location.lng}`,
  };
}

const samePlace = (a: Place | null, b: LatLng) =>
  !!a && Math.abs(a.lat - b.lat) < 1e-6 && Math.abs(a.lng - b.lng) < 1e-6;

type Props = {
  /** Without a trip: create one (step 1). With a trip: edit its route and details. */
  trip?: Trip;
  /** Where to centre the empty map (the user's home), if known. */
  home?: LatLng | null;
  onSaved?: (trip: Trip) => void;
};

/** Step 1 of logging a trip: from, to, when, with whom, how many rides, and the route on the map. */
export function TripRouteForm({ trip, home, onSaved }: Props) {
  const router = useRouter();
  const editing = !!trip;
  const [route, setRoute] = useState<RouteResult | null>(null);
  // The first route drawn is the saved one (edit) or the direct one (create).
  const [firstRoute, setFirstRoute] = useState<RouteResult | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: trip
      ? {
          origin: placeFromLocation(trip.origin),
          destination: placeFromLocation(trip.destination),
          departure: toWallClock(trip.departure),
          arrival: toWallClock(trip.arrival),
          travelling_with: trip.travelling_with ?? 0,
          number_of_rides: Math.max(trip.rides.length, 1),
        }
      : { origin: null, destination: null, departure: "", arrival: "", travelling_with: 0, number_of_rides: 1 },
  });
  const { errors, isSubmitting } = form.formState;
  const origin = useWatch({ control: form.control, name: "origin" });
  const destination = useWatch({ control: form.control, name: "destination" });
  const [initialWaypoints] = useState(() =>
    (trip?.route?.waypoints ?? [])
      .map((w) => w.location)
      .filter((p): p is LatLng => typeof p === "object" && p !== null && "lat" in p),
  );

  async function moveEndpoint(which: "origin" | "destination", position: LatLng) {
    const fallback: Place = {
      ...position,
      name: "Dropped pin",
      city: "",
      country: form.getValues(which)?.country ?? "",
      country_code: form.getValues(which)?.country_code ?? "",
      formatted_address: `${position.lat.toFixed(4)}, ${position.lng.toFixed(4)}`,
      place_id: `${position.lat},${position.lng}`,
    };
    form.setValue(which, fallback, { shouldDirty: true });
    const place = await reverseGeocode(position.lat, position.lng);
    if (place) form.setValue(which, { ...place, ...position }, { shouldDirty: true });
  }

  function swap() {
    const { origin: from, destination: to } = form.getValues();
    form.setValue("origin", to, { shouldDirty: true });
    form.setValue("destination", from, { shouldDirty: true });
  }

  async function onSubmit(values: Values) {
    setSubmitError(null);
    const from = values.origin!;
    const to = values.destination!;
    const originChanged = !trip || !samePlace(from, trip.origin);
    const destinationChanged = !trip || !samePlace(to, trip.destination);
    // When editing, keep the saved route, distance and countries unless the user changed the route:
    // re-routing old trips today gives other numbers, and Google may be unavailable now.
    const routeEdited =
      !!route?.found && JSON.stringify(route.route.waypoints) !== JSON.stringify(firstRoute?.route.waypoints);
    const sendRoute = !trip || originChanged || destinationChanged || routeEdited;
    const fallbackDistance = straightDistance(from, to);
    const result: RouteResult = route ?? {
      distance: fallbackDistance,
      google_duration: 0,
      country_distances: from.country
        ? [{ country: from.country, country_code: from.country_code, distance: fallbackDistance }]
        : [],
      route: {
        origin: { lat: from.lat, lng: from.lng },
        destination: { lat: to.lat, lng: to.lng },
        travelMode: "DRIVING",
        waypoints: [],
      },
      found: false,
    };

    const payload: Partial<TripPayload> = {
      departure: values.departure,
      arrival: values.arrival,
      travelling_with: values.travelling_with,
      ...(originChanged && { origin: from, from_name: from.name }),
      ...(destinationChanged && { destination: to, to_name: to.name }),
      ...(sendRoute && {
        distance: result.distance,
        google_duration: result.google_duration,
        country_distances: result.country_distances,
        route: result.route,
      }),
    };

    try {
      if (trip) {
        const saved = await updateTrip(clientApi(), trip.id, payload);
        await tripChanged(saved.id, saved.user.username);
        toast.success("Trip updated.");
        onSaved?.(saved);
      } else {
        const created = await createTrip(clientApi(), {
          ...(payload as TripPayload),
          number_of_rides: values.number_of_rides,
        });
        await tripChanged(created.id, created.user.username);
        toast.success(
          values.number_of_rides === 1
            ? "Trip saved! Now tell us about your ride."
            : `Trip saved! Now tell us about your ${values.number_of_rides} rides.`,
        );
        router.push(`/trips/${created.to_param}/edit`);
      }
    } catch (error) {
      setSubmitError(
        error instanceof ApiError ? error.messages.join(" ") : "Could not save the trip. Please try again.",
      );
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-6 lg:grid-cols-12 lg:gap-8">
      {/* Places first on phones so the map shows the route right below them. */}
      <div className="rounded-2xl border bg-card p-5 sm:p-6 lg:col-span-5">
        <FieldSet>
          <FieldLegend className="font-heading text-xl">Where</FieldLegend>
          <div className="grid gap-4">
            <Field data-invalid={!!errors.origin}>
              <FieldLabel htmlFor="trip-origin">From</FieldLabel>
              <Controller
                control={form.control}
                name="origin"
                render={({ field }) => (
                  <PlaceAutocomplete
                    id="trip-origin"
                    value={field.value}
                    onChange={field.onChange}
                    invalid={!!errors.origin}
                    placeholder="Where did you stick out your thumb?"
                  />
                )}
              />
              <FieldError errors={[errors.origin]} />
            </Field>
            <Field data-invalid={!!errors.destination}>
              <div className="flex items-center justify-between">
                <FieldLabel htmlFor="trip-destination">To</FieldLabel>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={swap}
                  className="text-muted-foreground"
                  aria-label="Swap start and destination"
                >
                  <ArrowDownUp /> Swap
                </Button>
              </div>
              <Controller
                control={form.control}
                name="destination"
                render={({ field }) => (
                  <PlaceAutocomplete
                    id="trip-destination"
                    value={field.value}
                    onChange={field.onChange}
                    invalid={!!errors.destination}
                    placeholder="Where did the road take you?"
                  />
                )}
              />
              <FieldError errors={[errors.destination]} />
            </Field>
          </div>
        </FieldSet>
      </div>

      <div className="lg:sticky lg:top-20 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:self-start">
        <RouteEditor
          origin={origin ? { lat: origin.lat, lng: origin.lng } : null}
          destination={destination ? { lat: destination.lat, lng: destination.lng } : null}
          fallbackCountry={origin?.country ? { country: origin.country, country_code: origin.country_code } : undefined}
          initialWaypoints={initialWaypoints}
          resetKey={resetKey}
          defaultCenter={home ?? undefined}
          defaultZoom={home ? 6 : 4}
          onChange={(result) => {
            setFirstRoute((first) => first ?? result);
            setRoute(result);
          }}
          onEndpointMoved={moveEndpoint}
          onError={setRouteError}
          className="h-[50vh] min-h-80 lg:h-[calc(100vh-14rem)]"
        />
        <RouteSummary
          route={origin && destination ? route : null}
          error={routeError}
          onReset={() => setResetKey((k) => k + 1)}
        />
      </div>

      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-2xl border bg-card p-5 sm:p-6">
          <FieldSet>
            <FieldLegend className="font-heading text-xl">When</FieldLegend>
            <Field data-invalid={!!errors.departure}>
              <FieldLabel htmlFor="trip-departure">Set off</FieldLabel>
              <Controller
                control={form.control}
                name="departure"
                render={({ field }) => (
                  <DateTimeField
                    id="trip-departure"
                    value={field.value}
                    invalid={!!errors.departure}
                    onChange={(value) => {
                      field.onChange(value);
                      // Most trips end the same day: start the arrival there.
                      if (!form.getValues("arrival")) form.setValue("arrival", `${value.slice(0, 10)}T18:00`);
                    }}
                  />
                )}
              />
              <FieldError errors={[errors.departure]} />
            </Field>
            <Field data-invalid={!!errors.arrival}>
              <FieldLabel htmlFor="trip-arrival">Arrived</FieldLabel>
              <Controller
                control={form.control}
                name="arrival"
                render={({ field }) => (
                  <DateTimeField
                    id="trip-arrival"
                    value={field.value}
                    invalid={!!errors.arrival}
                    defaultTime="18:00"
                    onChange={field.onChange}
                  />
                )}
              />
              <FieldError errors={[errors.arrival]} />
            </Field>
          </FieldSet>
        </div>

        <div className="rounded-2xl border bg-card p-5 sm:p-6">
          <FieldSet>
            <FieldLegend className="font-heading text-xl">Who</FieldLegend>
            <Controller
              control={form.control}
              name="travelling_with"
              render={({ field }) => (
                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={String(field.value)}
                  onValueChange={(value) => value && field.onChange(Number(value))}
                  className="grid w-full grid-cols-2 sm:grid-cols-4"
                  aria-label="Who you hitchhiked with"
                >
                  {TRAVELLING_WITH.map((option) => (
                    <ToggleGroupItem
                      key={option.value}
                      value={String(option.value)}
                      className="h-auto flex-col gap-1 py-3 data-[state=on]:border-signal data-[state=on]:bg-signal/25"
                    >
                      {option.people === 1 ? <User className="size-5" /> : <Users className="size-5" />}
                      <span className="text-xs">{option.label}</span>
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              )}
            />
          </FieldSet>
        </div>

        {!editing && (
          <div className="rounded-2xl border bg-card p-5 sm:p-6">
            <FieldSet>
              <FieldLegend className="font-heading text-xl">Rides</FieldLegend>
              <FieldDescription>
                Every car, truck or boat that took you a bit further counts as one ride. You can add the details next.
              </FieldDescription>
              <Controller
                control={form.control}
                name="number_of_rides"
                render={({ field }) => (
                  <div className="flex items-center gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-lg"
                      onClick={() => field.onChange(Math.max(1, field.value - 1))}
                      disabled={field.value <= 1}
                      aria-label="One ride less"
                    >
                      <Minus />
                    </Button>
                    <output
                      aria-live="polite"
                      className="min-w-16 text-center font-mono text-4xl font-semibold tabular-nums"
                    >
                      {field.value}
                    </output>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-lg"
                      onClick={() => field.onChange(Math.min(MAX_RIDES, field.value + 1))}
                      disabled={field.value >= MAX_RIDES}
                      aria-label="One ride more"
                    >
                      <Plus />
                    </Button>
                    <span className="text-sm text-muted-foreground">{field.value === 1 ? "ride" : "rides"}</span>
                  </div>
                )}
              />
            </FieldSet>
          </div>
        )}

        {submitError && (
          <div role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {submitError}
          </div>
        )}

        <Button type="submit" size="lg" disabled={isSubmitting} className="h-12 w-full text-base">
          {isSubmitting && <Loader2 className="animate-spin" />}
          {editing ? "Save changes" : "Save trip & add ride details"}
          {!editing && !isSubmitting && <ArrowRight />}
        </Button>
      </div>
    </form>
  );
}

function RouteSummary({
  route,
  error,
  onReset,
}: {
  route: RouteResult | null;
  error: string | null;
  onReset: () => void;
}) {
  if (!route && !error) {
    return (
      <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0" />
        Pick where you started and where you ended up. We draw the direct route, and you can drag it onto the roads you
        actually took.
      </p>
    );
  }
  return (
    <div className="mt-3 space-y-3">
      {error && (
        <p className="flex items-start gap-2 rounded-lg bg-amber-100 p-3 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100">
          <Info className="mt-0.5 size-4 shrink-0" /> {error}
        </p>
      )}
      {route && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border bg-card px-4 py-3 text-sm">
          <span>
            <span className="text-muted-foreground">Distance </span>
            <strong className="font-mono">{formatDistance(route.distance)}</strong>
          </span>
          {route.google_duration > 0 && (
            <span>
              <span className="text-muted-foreground">By car non-stop </span>
              <strong className="font-mono">{formatMinutes(route.google_duration / 60)}</strong>
            </span>
          )}
          <span className="flex flex-wrap items-center gap-2">
            {route.country_distances.map((c) => (
              <span key={c.country_code || c.country} className="inline-flex items-center gap-1" title={c.country}>
                <Flag code={c.country_code} />{" "}
                <span className="text-xs text-muted-foreground">{formatDistance(c.distance)}</span>
              </span>
            ))}
          </span>
          {route.found && (
            <Button type="button" variant="ghost" size="sm" onClick={onReset} className={cn("ml-auto")}>
              <RotateCcw /> Direct route
            </Button>
          )}
        </div>
      )}
      {route?.found && (
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0" />
          Drag the road on the map onto the way you actually went. Distance and countries update as you drag.
        </p>
      )}
    </div>
  );
}
