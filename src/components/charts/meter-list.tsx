import type { LucideIcon } from "lucide-react";

import { percent } from "@/lib/chart";
import { formatNumber } from "@/lib/format";

export type MeterRow = { label: string; value: number; icon?: LucideIcon };

/**
 * Parts of a whole as one bar per row (name and share above, bar below), on a
 * shared scale so rows compare. Keep the caller's order: rank nominal data,
 * keep natural order for ordered data.
 */
export function MeterList({ rows, unit }: { rows: MeterRow[]; unit: string }) {
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const max = Math.max(...rows.map((row) => row.value), 0);
  return (
    <ul className="space-y-3.5">
      {rows.map(({ label, value, icon: Icon }) => {
        const share = percent(value, total);
        return (
          <li key={label} title={`${label}: ${formatNumber(value)} ${unit} (${share}%)`}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                {Icon && <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />}
                <span className="truncate">{label}</span>
              </span>
              <span className="font-medium tabular-nums">{share}%</span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-r-[4px] bg-viz-bar/15">
              <div
                className="h-full rounded-r-[4px] bg-viz-bar"
                style={{ width: max > 0 ? `${(value / max) * 100}%` : 0 }}
              />
            </div>
            <span className="sr-only">
              {formatNumber(value)} {unit}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
