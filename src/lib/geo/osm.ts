import type { Place } from "@/lib/types";

// Free OpenStreetMap geocoding (ported from hitchlog-nextjs OpenStreetMapService):
// Photon for autocomplete, Nominatim for reverse geocoding. Both ask for at
// most about one request per second.

const PHOTON_URL = "https://photon.komoot.io/api";
const NOMINATIM_URL = "https://nominatim.openstreetmap.org";
const MIN_INTERVAL_MS = 1000;

let lastRequest = 0;

async function throttle(signal?: AbortSignal) {
  const wait = lastRequest + MIN_INTERVAL_MS - Date.now();
  if (wait > 0) {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, wait);
      signal?.addEventListener("abort", () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      });
    });
  }
  lastRequest = Date.now();
}

type PhotonFeature = {
  geometry: { coordinates: [number, number] };
  properties: {
    osm_id?: number;
    osm_type?: string;
    name?: string;
    city?: string;
    town?: string;
    village?: string;
    state?: string;
    country?: string;
    countrycode?: string;
    type?: string;
  };
};

export function placeFromPhoton(feature: PhotonFeature): Place {
  const p = feature.properties;
  const [lng, lat] = feature.geometry.coordinates;
  const city = p.city || p.town || p.village || (p.type === "city" ? p.name : "") || "";
  const name = p.name || city || p.country || "";
  const parts = [name, city !== name ? city : "", p.state, p.country].filter(Boolean);
  return {
    lat,
    lng,
    name,
    city,
    country: p.country ?? "",
    country_code: (p.countrycode ?? "").toUpperCase(),
    formatted_address: [...new Set(parts)].join(", "),
    place_id: p.osm_id ? `osm:${p.osm_type ?? ""}${p.osm_id}` : `${lat},${lng}`,
  };
}

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  if (query.trim().length < 2) return [];
  await throttle(signal);
  const url = `${PHOTON_URL}?q=${encodeURIComponent(query)}&limit=6&lang=en`;
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Photon error ${response.status}`);
  const data = (await response.json()) as { features?: PhotonFeature[] };
  return (data.features ?? []).map(placeFromPhoton);
}

type NominatimResult = {
  place_id?: number;
  display_name?: string;
  lat: string;
  lon: string;
  name?: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    hamlet?: string;
    county?: string;
    country?: string;
    country_code?: string;
  };
};

export function placeFromNominatim(data: NominatimResult): Place {
  const a = data.address ?? {};
  const city = a.city || a.town || a.village || a.hamlet || "";
  return {
    lat: parseFloat(data.lat),
    lng: parseFloat(data.lon),
    name: city || data.name || a.county || a.country || "",
    city,
    country: a.country ?? "",
    country_code: (a.country_code ?? "").toUpperCase(),
    formatted_address: data.display_name ?? "",
    place_id: data.place_id ? `osm:${data.place_id}` : `${data.lat},${data.lon}`,
  };
}

export async function reverseGeocode(lat: number, lng: number): Promise<Place | null> {
  await throttle();
  try {
    const response = await fetch(
      `${NOMINATIM_URL}/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1&accept-language=en&zoom=10`,
    );
    if (!response.ok) return null;
    return placeFromNominatim((await response.json()) as NominatimResult);
  } catch {
    return null;
  }
}
