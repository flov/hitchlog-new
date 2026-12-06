import Link from "next/link";

import { cn } from "@/lib/utils";

/** A raised thumb on a yellow road sign, plus the wordmark. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2", className)} aria-label="Hitchlog home">
      <span className="grid size-9 rotate-[-6deg] place-items-center rounded-md bg-signal text-signal-foreground shadow-sm transition-transform group-hover:rotate-0">
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
          <path d="M9.6 3.2c.5-1 1.9-1.2 2.6-.3.3.4.4.9.3 1.4L11.8 8h5.4a2.3 2.3 0 0 1 2.2 2.9l-1.7 6.6A3.3 3.3 0 0 1 14.5 20H8.3a1.3 1.3 0 0 1-1.3-1.3V9.6c0-.4.1-.8.4-1.1z" />
          <rect x="3" y="9" width="3" height="11" rx="1" />
        </svg>
      </span>
      <span className="font-heading text-xl font-semibold tracking-tight">hitchlog</span>
    </Link>
  );
}
