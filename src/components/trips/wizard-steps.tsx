import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const STEPS = ["Route & dates", "Rides & stories"];

/** "1 Route & dates — 2 Rides & stories" with the current step highlighted. */
export function WizardSteps({ current }: { current: 1 | 2 }) {
  return (
    <ol className="flex items-center gap-3 text-sm" aria-label="Steps">
      {STEPS.map((label, index) => {
        const step = index + 1;
        const done = step < current;
        const active = step === current;
        return (
          <li key={label} className="flex items-center gap-3" aria-current={active ? "step" : undefined}>
            {index > 0 && <span className="road-line w-10 sm:w-16" aria-hidden />}
            <span
              className={cn(
                "grid size-7 place-items-center rounded-full border-2 font-mono text-xs font-bold",
                active && "border-road bg-signal text-signal-foreground",
                done && "border-road bg-road text-signal",
                !active && !done && "text-muted-foreground",
              )}
            >
              {done ? <Check className="size-4" /> : step}
            </span>
            <span className={cn("font-medium", !active && "text-muted-foreground")}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
