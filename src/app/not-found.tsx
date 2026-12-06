import { Signpost } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="paper flex min-h-[70vh] items-center justify-center px-4 py-20">
      <div className="max-w-md text-center">
        <div className="mx-auto grid size-24 rotate-45 place-items-center rounded-2xl border-[5px] border-road bg-signal">
          <Signpost className="size-10 -rotate-45 text-signal-foreground" aria-hidden />
        </div>
        <p className="mt-10 font-mono text-sm text-muted-foreground">404</p>
        <h1 className="mt-2 text-4xl font-semibold">Wrong exit</h1>
        <p className="mt-3 text-muted-foreground">
          This road doesn&apos;t go anywhere. The page may have been deleted, or the link has a typo.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button asChild>
            <Link href="/">Back to the start</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/stories">Read stories</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
