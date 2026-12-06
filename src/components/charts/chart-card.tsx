import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type TableView = { columns: [string, string]; rows: [string, string][] };

/** A titled card for one chart, with its numbers as a table behind a disclosure. */
export function ChartCard({
  title,
  description,
  table,
  children,
  className,
}: {
  title: string;
  description?: ReactNode;
  table?: TableView;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex flex-col rounded-2xl border bg-card p-5 sm:p-6", className)}>
      <h3 className="font-heading text-xl font-semibold">{title}</h3>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-5 flex-1">{children}</div>
      {table && table.rows.length > 0 && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Show as table</summary>
          <table className="mt-2 w-full text-left">
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th className="py-1 font-medium">{table.columns[0]}</th>
                <th className="py-1 text-right font-medium">{table.columns[1]}</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {table.rows.map(([label, value]) => (
                <tr key={label} className="border-t">
                  <td className="py-1">{label}</td>
                  <td className="py-1 text-right">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </section>
  );
}

/** Shown instead of a chart when there is nothing to plot yet. */
export function NoChartData({ children = "Not enough data yet." }: { children?: ReactNode }) {
  return <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">{children}</p>;
}
