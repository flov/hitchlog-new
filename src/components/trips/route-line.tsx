import { Flag } from "@/components/common/flag";
import { cn } from "@/lib/utils";

/** "Berlin ——— Hamburg" with flags and a dashed road in between. */
export function RouteLine({
  from,
  to,
  fromCode,
  toCode,
  className,
  size = "md",
}: {
  from: string;
  to: string;
  fromCode?: string | null;
  toCode?: string | null;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const text = size === "lg" ? "text-3xl sm:text-5xl" : size === "md" ? "text-xl" : "text-base";
  return (
    <div className={cn("flex min-w-0 items-center gap-3 font-heading font-semibold", text, className)}>
      <span className="flex min-w-0 items-center gap-2">
        <Flag code={fromCode} className={size === "lg" ? "h-6" : undefined} />
        <span className="truncate">{from}</span>
      </span>
      <span className="road-line min-w-8 flex-1 opacity-80" aria-hidden />
      <span className="sr-only">to</span>
      <span className="flex min-w-0 items-center gap-2">
        <Flag code={toCode} className={size === "lg" ? "h-6" : undefined} />
        <span className="truncate">{to}</span>
      </span>
    </div>
  );
}
