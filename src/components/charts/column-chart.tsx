import { compact, niceTicks } from "@/lib/chart";
import { formatNumber } from "@/lib/format";

export type Column = { label: string; value: number };

/**
 * One series as columns on a shared baseline, in the caller's (natural) order.
 * Hover or focus a column for its value; the tallest one is labelled on its cap.
 */
export function ColumnChart({
  columns,
  unit,
  /** Show every nth x label when there are many columns. */
  labelEvery = 1,
  height = 192,
}: {
  columns: Column[];
  unit: string;
  labelEvery?: number;
  height?: number;
}) {
  const ticks = niceTicks(Math.max(...columns.map((c) => c.value), 0));
  const top = ticks[ticks.length - 1] || 1;
  const peak = columns.reduce((best, c, i) => (c.value > (columns[best]?.value ?? -1) ? i : best), 0);

  return (
    // pt-2 leaves room for the top tick label, which is centred on its gridline.
    <div className="flex gap-2 pt-2">
      {/* y axis */}
      <div
        className="relative w-9 shrink-0 text-right text-[11px] text-muted-foreground tabular-nums"
        style={{ height }}
      >
        {ticks.map((tick) => (
          <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(tick / top) * 100}%` }}>
            {compact(tick)}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative" style={{ height }}>
          {ticks.map((tick) => (
            <div
              key={tick}
              className="absolute inset-x-0 border-t border-border/70"
              style={{ bottom: `${(tick / top) * 100}%` }}
              aria-hidden
            />
          ))}
          <ol className="absolute inset-0 flex items-end gap-[2px]">
            {columns.map((column, index) => (
              <li
                key={column.label}
                tabIndex={0}
                aria-label={`${column.label}: ${formatNumber(column.value)} ${unit}`}
                className="group relative flex h-full flex-1 items-end justify-center outline-none"
              >
                <div
                  className="w-full max-w-6 rounded-t-[4px] bg-viz-bar transition-opacity group-hover:opacity-80 group-focus-visible:ring-2 group-focus-visible:ring-ring"
                  style={{ height: `${(column.value / top) * 100}%` }}
                />
                {index === peak && column.value > 0 && (
                  <span
                    className="absolute text-[11px] font-medium tabular-nums group-hover:hidden"
                    style={{ bottom: `calc(${(column.value / top) * 100}% + 4px)` }}
                  >
                    {compact(column.value)}
                  </span>
                )}
                <span
                  style={{ bottom: `calc(${(column.value / top) * 100}% + 6px)` }}
                  className="pointer-events-none absolute z-10 hidden rounded-md border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-md group-hover:block group-focus-visible:block"
                >
                  <span className="font-medium">{column.label}</span> · {formatNumber(column.value)} {unit}
                </span>
              </li>
            ))}
          </ol>
        </div>
        {/* x axis */}
        <ol className="mt-1.5 flex gap-[2px] text-[11px] text-muted-foreground" aria-hidden>
          {columns.map((column, index) => (
            <li key={column.label} className="flex-1 text-center whitespace-nowrap">
              {index % labelEvery === 0 ? column.label : ""}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
