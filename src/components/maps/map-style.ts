import type { LatLng } from "@/lib/types";

// Route drawn as a dark road with a yellow dashed centre line.
export const ROAD_COLOR = "#34302b";
export const MARKING_COLOR = "#f2c230";

export const roadPolyline: Omit<google.maps.PolylineOptions, "path" | "map"> = {
  strokeColor: ROAD_COLOR,
  strokeOpacity: 0.9,
  strokeWeight: 7,
  zIndex: 1,
};

export function markingPolyline(): Omit<google.maps.PolylineOptions, "path" | "map"> {
  return {
    strokeOpacity: 0,
    zIndex: 2,
    icons: [
      {
        icon: { path: "M 0,-1 0,1", strokeOpacity: 1, strokeColor: MARKING_COLOR, scale: 2 },
        offset: "0",
        repeat: "12px",
      },
    ],
  };
}

export function boundsOf(points: LatLng[]) {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const pad = 0.02;
  return {
    north: Math.max(...lats) + pad,
    south: Math.min(...lats) - pad,
    east: Math.max(...lngs) + pad,
    west: Math.min(...lngs) - pad,
  };
}

export const isLatLng = (value: unknown): value is LatLng =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as LatLng).lat === "number" &&
  typeof (value as LatLng).lng === "number";
