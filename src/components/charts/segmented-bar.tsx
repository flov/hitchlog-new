import { percent } from "@/lib/chart";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export type Segment = { label: string; value: number };

// Fixed slot order; the label ink follows each fill's lightness (see --viz-* in globals.css).
const SLOTS = [
  { fill: "bg-viz-1", ink: "text-white dark:text-neutral-950" },
  { fill: "bg-viz-2", ink: "text-white dark:text-neutral-950" },
  { fill: "bg-viz-3", ink: "text-neutral-950" },
];

/** Shares printed inside a block need about this much room. */
const MIN_LABELLED_SHARE = 9;

/**
 * One whole split into up to three parts, read at a glance: a 28px bar of
 * blocks with their share printed inside, and a legend naming them. Parts keep
 * their slot (and colour) even when another part is zero.
 */
export function SegmentedBar({ parts, unit }: { parts: Segment[]; unit: string }) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const items = parts.slice(0, SLOTS.length).map((part, index) => ({
    ...part,
    ...SLOTS[index],
    share: percent(part.value, total),
  }));
  const summary = items.map((p) => `${p.label} ${p.share}%`).join(", ");

  return (
    <div>
      <div role="img" aria-label={summary} className="flex h-7 gap-[2px]">
        {items
          .filter((part) => part.value > 0)
          .map((part) => (
            <div
              key={part.label}
              title={`${part.label}: ${formatNumber(part.value)} ${unit} (${part.share}%)`}
              className={cn("flex items-center rounded-[4px] px-2 text-xs font-semibold", part.fill, part.ink)}
              style={{ width: `${(part.value / total) * 100}%` }}
            >
              {part.share >= MIN_LABELLED_SHARE && `${part.share}%`}
            </div>
          ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {items.map((part) => (
          <li key={part.label} className="flex items-center gap-2">
            <span className={cn("size-3 rounded-[3px]", part.fill)} aria-hidden />
            {part.label}
            {part.share < MIN_LABELLED_SHARE && (
              <span className="text-muted-foreground tabular-nums">{part.share}%</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
