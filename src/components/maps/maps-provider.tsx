"use client";

import { APIProvider } from "@vis.gl/react-google-maps";
import { MapPinOff } from "lucide-react";
import type { ReactNode } from "react";

import { GOOGLE_MAPS_KEY } from "@/lib/config";
import { cn } from "@/lib/utils";

/**
 * Loads the Maps JavaScript API. `language="en"` matters: the trip form reads
 * "Entering <Country>" from the step instructions to split km per country.
 */
export function MapsProvider({ children }: { children: ReactNode }) {
  if (!GOOGLE_MAPS_KEY) return <>{children}</>;
  return (
    <APIProvider apiKey={GOOGLE_MAPS_KEY} language="en" libraries={["routes", "geometry", "marker"]}>
      {children}
    </APIProvider>
  );
}

export const hasMapsKey = () => Boolean(GOOGLE_MAPS_KEY);

export function MapsUnavailable({ className }: { className?: string }) {
  return (
    <div
      className={cn("grid place-items-center rounded-2xl border border-dashed bg-muted/40 p-6 text-center", className)}
    >
      <div className="max-w-xs text-sm text-muted-foreground">
        <MapPinOff className="mx-auto mb-2 size-6" />
        The map needs a Google Maps key. Set <code>NEXT_PUBLIC_GOOGLE_MAPS_KEY</code> in <code>.env.local</code>.
      </div>
    </div>
  );
}
