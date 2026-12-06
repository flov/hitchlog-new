import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** A ticket-stub shaped stat: big mono number, small caps label. */
export function StatStub({
  label,
  value,
  hint,
  icon: Icon,
  className,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <div className={cn("ticket rounded-xl border bg-card py-4 pr-4 pl-6", className)}>
      <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {Icon && <Icon className="size-3.5" aria-hidden />}
        {label}
      </div>
      <div className="mt-1 font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{value}</div>
      {hint && <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

/** A yellow diamond road sign holding a number, for "in numbers" sections. */
export function RoadSign({ value, label, caption }: { value: ReactNode; label: string; caption?: ReactNode }) {
  return (
    <figure className="flex flex-col items-center text-center">
      <div className="grid size-32 rotate-45 place-items-center rounded-2xl border-[5px] border-road bg-signal shadow-md sm:size-36">
        <div className="-rotate-45 px-2">
          <div className="font-mono text-2xl leading-none font-bold text-signal-foreground sm:text-3xl">{value}</div>
          <div className="mt-1 text-[10px] font-bold tracking-widest text-signal-foreground/80 uppercase">{label}</div>
        </div>
      </div>
      {caption && <figcaption className="mt-8 max-w-[14rem] text-sm text-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}
