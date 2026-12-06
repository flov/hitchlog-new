"use client";

import { useMemo, useState } from "react";

import { Flag } from "@/components/common/flag";
import { formatNumber } from "@/lib/format";
import { countryName } from "@/lib/geo/countries";
import { cn } from "@/lib/utils";

import type { CountryShape } from "./geometry";

type Props = {
  shapes: CountryShape[];
  values: Record<string, number>;
  unit: string;
  formatValue?: "number" | "percent";
  width: number;
  height: number;
  className?: string;
};

const STEPS = 6;

/** Signal yellow → terracotta → asphalt, on a log scale. */
function colorFor(t: number) {
  if (t < 0.5) return `color-mix(in oklch, var(--signal) ${Math.round((1 - t * 2) * 100)}%, var(--terracotta))`;
  return `color-mix(in oklch, var(--terracotta) ${Math.round((1 - (t - 0.5) * 2) * 100)}%, var(--road))`;
}

export function WorldMapView({ shapes, values, unit, formatValue = "number", width, height, className }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const max = useMemo(() => Math.max(1, ...Object.values(values)), [values]);
  const scale = (value: number) =>
    formatValue === "percent" ? value / Math.max(max, 1) : Math.log1p(value) / Math.log1p(max);
  const format = (value: number) => (formatValue === "percent" ? `${formatNumber(value)}%` : formatNumber(value));
  const ranked = useMemo(
    () =>
      Object.entries(values)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5),
    [values],
  );

  return (
    <div className={cn("relative", className)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`World map of ${unit} per country`}
      >
        {shapes.map((shape, index) => {
          const value = values[shape.code];
          const t = value ? Math.min(1, Math.max(0, scale(value))) : null;
          const fill = t === null ? "var(--muted)" : colorFor(Math.round(t * STEPS) / STEPS);
          return (
            <path
              key={`${shape.code}-${index}`}
              d={shape.d}
              fill={fill}
              stroke="var(--background)"
              strokeWidth={0.6}
              className={cn("transition-opacity", hovered && hovered !== shape.code && value && "opacity-70")}
              onMouseEnter={() => setHovered(shape.code)}
              onMouseLeave={() => setHovered(null)}
            >
              <title>{`${countryName(shape.code)}: ${value ? `${format(value)} ${unit}` : `no ${unit} yet`}`}</title>
            </path>
          );
        })}
      </svg>
      <div className="pointer-events-none absolute bottom-2 left-2 rounded-lg border bg-card/90 px-3 py-2 text-sm shadow-sm backdrop-blur">
        {hovered ? (
          <span className="flex items-center gap-2">
            <Flag code={hovered} />
            <span className="font-medium">{countryName(hovered)}</span>
            <span className="font-mono text-muted-foreground">
              {values[hovered] ? `${format(values[hovered])} ${unit}` : "–"}
            </span>
          </span>
        ) : (
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {ranked.map(([code, value]) => (
              <span key={code} className="flex items-center gap-1">
                <Flag code={code} /> {format(value)}
              </span>
            ))}
          </span>
        )}
      </div>
    </div>
  );
}
