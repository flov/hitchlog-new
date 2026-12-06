import { Flag } from "@/components/common/flag";
import { formatDistance } from "@/lib/format";
import { countryName } from "@/lib/geo/countries";
import type { CountryDistance } from "@/lib/types";

/** Kilometres per country as bars, longest first. */
export function CountryBars({ countries }: { countries: CountryDistance[] }) {
  const rows = [...countries].filter((c) => c.distance > 0).sort((a, b) => b.distance - a.distance);
  const total = rows.reduce((sum, c) => sum + c.distance, 0);
  if (!rows.length) return null;
  return (
    <ul className="space-y-3">
      {rows.map((country, index) => {
        const share = Math.round((country.distance / total) * 100);
        const name = country.country_code ? countryName(country.country_code) : country.country;
        return (
          <li key={`${country.country_code ?? country.country}-${index}`}>
            <div className="flex items-center gap-2 text-sm">
              <Flag code={country.country_code} />
              <span className="font-medium">{name}</span>
              <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
                {formatDistance(country.distance)} · {share}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-signal" style={{ width: `${Math.max(share, 2)}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
