"use client";

import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

/** Shown when a page fails to render, most often because the API could not be reached. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="font-mono text-sm tracking-widest text-terracotta uppercase">Flat tyre</p>
      <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">Something broke down on the way</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        This page could not be loaded. It is probably on our side; try again in a moment.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>
          <RotateCcw /> Try again
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Back to the start</Link>
        </Button>
      </div>
      {error.digest && <p className="mt-8 font-mono text-xs text-muted-foreground">Error {error.digest}</p>}
    </div>
  );
}
