import { EXPERIENCES } from "@/lib/domain";
import type { Experience, TripQuery } from "@/lib/types";

/** The /trips URL filters. */
export type TripFilters = {
  country?: string;
  experience?: Experience;
  story?: boolean;
  photo?: boolean;
  video?: boolean;
  tag?: string;
  sort?: "likes";
  /** Bounding box of trip starts: south, west, north, east. */
  area?: [number, number, number, number];
  page: number;
};

type Params = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() || undefined;

function parseArea(value: string | undefined): TripFilters["area"] {
  if (!value) return undefined;
  const numbers = value.split(",").map(Number);
  if (numbers.length !== 4 || numbers.some((n) => !Number.isFinite(n))) return undefined;
  const [south, west, north, east] = numbers;
  if (south < -90 || north > 90 || south >= north || west < -180 || east > 180) return undefined;
  return [south, west, north, east];
}

/** Validated filters from the URL; unknown values are dropped. */
export function tripFiltersFromParams(params: Params): TripFilters {
  const country = first(params.country)?.toUpperCase();
  const page = Number.parseInt(first(params.page) ?? "1", 10);
  return {
    country: country && /^[A-Z]{2}$/.test(country) ? country : undefined,
    experience: EXPERIENCES.find((e) => e.value === first(params.experience))?.value,
    story: first(params.story) === "true" || undefined,
    photo: first(params.photo) === "true" || undefined,
    video: first(params.video) === "true" || undefined,
    tag: first(params.tag)?.slice(0, 100),
    sort: first(params.sort) === "likes" ? "likes" : undefined,
    area: parseArea(first(params.area)),
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 10_000) : 1,
  };
}

/** Filters as URL params; `page` is left out unless asked for. */
export function tripParams(filters: Partial<TripFilters>, page?: number): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.country) params.set("country", filters.country);
  if (filters.experience) params.set("experience", filters.experience);
  if (filters.story) params.set("story", "true");
  if (filters.photo) params.set("photo", "true");
  if (filters.video) params.set("video", "true");
  if (filters.tag) params.set("tag", filters.tag);
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.area) params.set("area", filters.area.map((n) => n.toFixed(3)).join(","));
  if (page && page > 1) params.set("page", String(page));
  return params;
}

/** Filters as the Ransack `q` of GET /trips. */
export function tripQuery(filters: TripFilters): TripQuery {
  const q: TripQuery = {};
  if (filters.country) q.from_country_code_eq = filters.country;
  if (filters.experience) q.rides_experience_eq = filters.experience;
  if (filters.story) q.rides_story_present = true;
  if (filters.photo) q.rides_photo_present = true;
  if (filters.video) q.rides_youtube_present = true;
  if (filters.tag) q.rides_tags_name_eq = filters.tag;
  if (filters.sort === "likes") q.sort_by_likes = true;
  if (filters.area) {
    const [south, west, north, east] = filters.area;
    Object.assign(q, { from_lat_gt: south, from_lat_lt: north, from_lng_gt: west, from_lng_lt: east });
  }
  return q;
}
