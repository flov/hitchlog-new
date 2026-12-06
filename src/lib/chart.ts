/** Round axis ticks from 0 up to at least `max`: 0 / 500 / 1,000 / 1,500. */
export function niceTicks(max: number, count = 4): number[] {
  if (!(max > 0)) return [0];
  const rough = max / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? 10 * magnitude;
  const ticks = [];
  for (let tick = 0; tick < max + step - 1e-9; tick += step) ticks.push(Math.round(tick * 1e6) / 1e6);
  return ticks;
}

/** Share of a total in whole percent; 0 when the total is 0. */
export const percent = (value: number, total: number) => (total > 0 ? Math.round((value / total) * 100) : 0);

/** 1,284 / 12.9K / 4.2M for axis ticks and tight labels. */
export const compact = (value: number) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value);
