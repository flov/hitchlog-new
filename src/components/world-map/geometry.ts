import "server-only";

import { geoEqualEarth, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";

import { alpha2FromNumeric } from "@/lib/geo/countries";

export const MAP_WIDTH = 960;
export const MAP_HEIGHT = 470;

export type CountryShape = { code: string; d: string };

let shapes: CountryShape[] | null = null;

/** SVG paths for every country (without Antarctica), computed once per server. */
export function countryShapes(): CountryShape[] {
  if (shapes) return shapes;
  const topology = world as unknown as Topology<{ countries: GeometryCollection }>;
  const collection = feature(topology, topology.objects.countries) as FeatureCollection<Geometry>;
  const features = collection.features.filter((f: Feature) => String(f.id) !== "010");
  const projection = geoEqualEarth().fitSize([MAP_WIDTH, MAP_HEIGHT], {
    type: "FeatureCollection",
    features,
  });
  const path = geoPath(projection);
  shapes = features
    .map((f) => ({
      // Kosovo and Northern Cyprus have no numeric code in world-atlas.
      code: f.id ? alpha2FromNumeric(f.id) : f.properties?.name === "Kosovo" ? "XK" : "",
      d: path(f) ?? "",
    }))
    .filter((s) => s.d);
  return shapes;
}
