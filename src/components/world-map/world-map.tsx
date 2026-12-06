import { WorldMapView } from "@/components/world-map/world-map-view";
import { MAP_HEIGHT, MAP_WIDTH, countryShapes } from "@/components/world-map/geometry";

/**
 * Choropleth of a value per country (ISO alpha-2 → number). The SVG paths are
 * computed on the server; the client part only handles hover.
 */
export function WorldMap({
  values,
  unit,
  formatValue,
  className,
}: {
  values: Record<string, number>;
  /** e.g. "trips", "km" */
  unit: string;
  formatValue?: "number" | "percent";
  className?: string;
}) {
  const clean = Object.fromEntries(
    Object.entries(values).filter(([code, value]) => /^[A-Z]{2}$/.test(code) && value > 0),
  );
  return (
    <WorldMapView
      shapes={countryShapes()}
      values={clean}
      unit={unit}
      formatValue={formatValue}
      width={MAP_WIDTH}
      height={MAP_HEIGHT}
      className={className}
    />
  );
}
