import type { LatLng } from "@/lib/types";

// Driving routes from the public OSRM demo server (free, ported from
// hitchlog-nextjs OSRMRouteService). Used to draw trips that have no saved
// Google polyline; legacy trips pass their dragged waypoints as via points.

const OSRM_URL = "https://router.project-osrm.org/route/v1/driving";

export async function osrmRoute(points: LatLng[]): Promise<LatLng[] | null> {
  if (points.length < 2) return null;
  const coords = points.map((p) => `${p.lng},${p.lat}`).join(";");
  try {
    const response = await fetch(`${OSRM_URL}/${coords}?overview=full&geometries=geojson`);
    if (!response.ok) return null;
    const data = await response.json();
    const coordinates: [number, number][] | undefined = data.routes?.[0]?.geometry?.coordinates;
    if (data.code !== "Ok" || !coordinates?.length) return null;
    return coordinates.map(([lng, lat]) => ({ lat, lng }));
  } catch {
    return null;
  }
}
