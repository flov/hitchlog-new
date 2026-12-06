"use client";

import { AdvancedMarker } from "@vis.gl/react-google-maps";

import type { LatLng } from "@/lib/types";

/** Start: asphalt dot. End: yellow road sign with a flag. */
export function EndpointMarker({ position, kind, title }: { position: LatLng; kind: "start" | "end"; title?: string }) {
  return (
    <AdvancedMarker position={position} title={title} zIndex={kind === "end" ? 10 : 9}>
      {kind === "start" ? (
        <span className="block size-4 rounded-full border-[3px] border-white bg-[#34302b] shadow-md" />
      ) : (
        <span className="grid size-7 rotate-45 place-items-center rounded-md border-2 border-[#34302b] bg-[#f2c230] shadow-md">
          <span className="block size-2 -rotate-45 rounded-full bg-[#34302b]" />
        </span>
      )}
    </AdvancedMarker>
  );
}
