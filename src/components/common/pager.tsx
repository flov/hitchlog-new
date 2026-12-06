import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Page numbers around the current page, with gaps: 1 … 4 5 [6] 7 8 … 20 */
export function pageWindow(page: number, total: number, around = 2): (number | null)[] {
  const pages = new Set([1, total]);
  for (let p = page - around; p <= page + around; p++) if (p >= 1 && p <= total) pages.add(p);
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? [null, p] : [p]));
}

/** Server-rendered pagination with client-side navigation. */
export function Pager({
  page,
  totalPages,
  href,
  className,
}: {
  page: number;
  totalPages: number;
  href: (page: number) => string;
  className?: string;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className={cn("flex items-center justify-center gap-1", className)}>
      <Button variant="ghost" size="sm" asChild={page > 1} disabled={page <= 1}>
        {page > 1 ? (
          <Link href={href(page - 1)} rel="prev">
            <ChevronLeft /> Previous
          </Link>
        ) : (
          <>
            <ChevronLeft /> Previous
          </>
        )}
      </Button>
      <ul className="hidden items-center gap-1 sm:flex">
        {pageWindow(page, totalPages).map((p, i) =>
          p === null ? (
            <li key={`gap-${i}`} className="px-1 text-muted-foreground" aria-hidden>
              …
            </li>
          ) : (
            <li key={p}>
              <Button variant={p === page ? "outline" : "ghost"} size="icon-sm" asChild>
                <Link href={href(p)} aria-current={p === page ? "page" : undefined}>
                  {p}
                </Link>
              </Button>
            </li>
          ),
        )}
      </ul>
      <span className="px-2 text-sm text-muted-foreground sm:hidden">
        {page} / {totalPages}
      </span>
      <Button variant="ghost" size="sm" asChild={page < totalPages} disabled={page >= totalPages}>
        {page < totalPages ? (
          <Link href={href(page + 1)} rel="next">
            Next <ChevronRight />
          </Link>
        ) : (
          <>
            Next <ChevronRight />
          </>
        )}
      </Button>
    </nav>
  );
}
