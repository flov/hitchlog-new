import Link from "next/link";

import { formatNumber } from "@/lib/format";

export type RankingRow = { label: string; value: number; href?: string };

/** A ranked leaderboard: place, name, a bar on a shared scale and the figure. Rows arrive sorted. */
export function RankingList({ rows, unit }: { rows: RankingRow[]; unit: string }) {
  const max = Math.max(...rows.map((row) => row.value), 0);
  return (
    <ol className="space-y-3">
      {rows.map((row, index) => (
        <li key={row.label} className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-x-2">
          <span className="pt-0.5 font-mono text-sm text-muted-foreground tabular-nums">{index + 1}.</span>
          <div>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              {row.href ? (
                <Link href={row.href} className="truncate font-medium hover:underline">
                  {row.label}
                </Link>
              ) : (
                <span className="truncate font-medium">{row.label}</span>
              )}
              <span className="shrink-0 tabular-nums">
                {formatNumber(row.value)} <span className="text-muted-foreground">{unit}</span>
              </span>
            </div>
            <div className="mt-1.5 h-2 rounded-r-[4px] bg-viz-bar/15">
              <div
                className="h-full rounded-r-[4px] bg-viz-bar"
                style={{ width: max > 0 ? `${(row.value / max) * 100}%` : 0 }}
              />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
