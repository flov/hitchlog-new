import { DRIVER_GENDERS, EXPERIENCES, VEHICLES } from "@/lib/domain";
import type { RideFeedQuery } from "@/lib/types";

export const STORY_SORTS = [
  { value: "newest", label: "Newest" },
  { value: "likes", label: "Most liked" },
  { value: "longest", label: "Longest reads" },
  { value: "random", label: "Shuffled" },
] as const;

type Sort = (typeof STORY_SORTS)[number]["value"];
type Params = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() || undefined;

/** The /stories URL filters, validated, as a GET /rides query. Unknown values are dropped. */
export function storyQueryFromParams(params: Params): RideFeedQuery {
  const experience = EXPERIENCES.find((e) => e.value === first(params.experience))?.value;
  const vehicle = VEHICLES.find((v) => v.value === first(params.vehicle))?.value;
  const gender = DRIVER_GENDERS.find((g) => g.value === first(params.gender))?.value;
  const country = first(params.country)?.toUpperCase();
  const sort = STORY_SORTS.find((s) => s.value === first(params.sort))?.value as Sort | undefined;
  const seed = first(params.seed)?.slice(0, 32);
  return {
    story: true,
    tag: first(params.tag)?.slice(0, 100),
    experience,
    vehicle,
    gender,
    country: country && /^[A-Z]{2}$/.test(country) ? country : undefined,
    photo: first(params.photo) === "true" || undefined,
    sort: sort ?? "newest",
    seed: sort === "random" ? (seed ?? "hitchlog") : undefined,
  };
}

/** Same filters as URL search params (for links and router.replace). */
export function storyParams(query: RideFeedQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.tag) params.set("tag", query.tag);
  if (query.experience) params.set("experience", query.experience);
  if (query.vehicle) params.set("vehicle", query.vehicle);
  if (query.gender) params.set("gender", query.gender);
  if (query.country) params.set("country", query.country);
  if (query.photo) params.set("photo", "true");
  if (query.sort && query.sort !== "newest") params.set("sort", query.sort);
  if (query.sort === "random" && query.seed) params.set("seed", query.seed);
  return params;
}
