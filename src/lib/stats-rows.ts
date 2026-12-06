import type { Column } from "@/components/charts/column-chart";
import type { TableView } from "@/components/charts/chart-card";
import type { MeterRow } from "@/components/charts/meter-list";
import type { Segment } from "@/components/charts/segmented-bar";
import { EXPERIENCES, VEHICLES } from "@/lib/domain";
import { formatNumber } from "@/lib/format";
import type { DriverGender, ExperienceKey, Vehicle } from "@/lib/types";

// Turns the API's count objects into chart rows. Ordered data keeps its order;
// nominal data (vehicles) is ranked.

export const driverGenderParts = (counts: Partial<Record<DriverGender, number>>): Segment[] => [
  { label: "Female", value: counts.female ?? 0 },
  { label: "Male", value: counts.male ?? 0 },
  { label: "Mixed group", value: counts.mixed ?? 0 },
];

export const vehicleRows = (counts: Partial<Record<Vehicle, number>>): MeterRow[] =>
  VEHICLES.map((v) => ({ label: v.label, value: counts[v.value] ?? 0, icon: v.icon }))
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value);

export const experienceRows = (counts: Partial<Record<ExperienceKey, number>>): MeterRow[] =>
  EXPERIENCES.map((e) => ({ label: e.label, value: counts[e.key] ?? 0, icon: e.icon }));

export const travellingWithRows = (counts: Partial<Record<string, number>>): MeterRow[] =>
  [
    { label: "Alone", value: counts.alone ?? 0 },
    { label: "In a pair", value: counts.in_pairs ?? 0 },
    { label: "Three of us", value: counts.with_three ?? 0 },
    { label: "Four of us", value: counts.with_four ?? 0 },
    { label: "Five or more", value: counts.with_five_or_more ?? 0 },
  ].filter((row, index) => index < 4 || row.value > 0);

export const total = (rows: { value: number }[]) => rows.reduce((sum, row) => sum + row.value, 0);

/** The numbers behind a chart, for its "Show as table" view. */
export const tableOf = (rows: { label: string; value: number }[], columns: [string, string]): TableView => ({
  columns,
  rows: rows.map((row) => [row.label, formatNumber(row.value)]),
});

/** Ages with trips, filling gaps so the x axis stays continuous. */
export function ageColumns(pairs: [number, number][]): Column[] {
  const valid = pairs.filter(([age]) => age >= 10 && age <= 90).sort((a, b) => a[0] - b[0]);
  if (!valid.length) return [];
  const byAge = new Map(valid);
  const columns: Column[] = [];
  for (let age = valid[0][0]; age <= valid[valid.length - 1][0]; age++) {
    columns.push({ label: String(age), value: byAge.get(age) ?? 0 });
  }
  return columns;
}
