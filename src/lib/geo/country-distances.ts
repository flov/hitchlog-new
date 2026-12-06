import { countryCode } from "@/lib/geo/countries";
import type { CountryDistance } from "@/lib/types";

// Splits a Google driving route into km per country. The leg addresses end in
// the start and end country, and Google's step instructions announce every
// border crossing as "Entering <Country>" (the API must use language "en").
// Ported from hitchlog-nextjs getCountriesForResult, extended to merge repeated
// countries and to attach ISO codes locally.

type Step = { instructions?: string; distance?: { value: number } };
type Leg = { start_address: string; end_address: string; distance?: { value: number }; steps: Step[] };
type DirectionsLike = { routes: { legs: Leg[] }[] };

const ENTERING = /Entering\s+(?:<[^>]*>)*\s*([^<]+?)\s*(?:<|$)/;

export function lastAddressPart(address: string) {
  return address.split(",").pop()?.trim() ?? "";
}

export function countryDistancesFromDirections(result: DirectionsLike): CountryDistance[] {
  const legs = result.routes[0]?.legs ?? [];
  if (!legs.length) return [];

  const totals = new Map<string, number>();
  let current = lastAddressPart(legs[0].start_address);
  let sinceBorder = 0;

  for (const leg of legs) {
    for (const step of leg.steps) {
      sinceBorder += step.distance?.value ?? 0;
      const entering = step.instructions?.match(ENTERING)?.[1];
      if (entering && entering !== current) {
        totals.set(current, (totals.get(current) ?? 0) + sinceBorder);
        current = entering;
        sinceBorder = 0;
      }
    }
  }
  totals.set(current, (totals.get(current) ?? 0) + sinceBorder);

  return [...totals.entries()]
    .filter(([country, distance]) => country && distance > 0)
    .map(([country, distance]) => ({ country, country_code: countryCode(country), distance }));
}
