"use client";

import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { StoryCard } from "@/components/stories/story-card";
import { Button } from "@/components/ui/button";
import { clientApi } from "@/lib/api/client";
import { listRides } from "@/lib/api/endpoints/rides";
import { pluralize } from "@/lib/format";
import type { FeedRide, RideFeed, RideFeedQuery } from "@/lib/types";

/** First page from the server, further pages fetched in the browser. Key it by the query. */
export function StoryFeed({ initial, query }: { initial: RideFeed; query: RideFeedQuery }) {
  const [rides, setRides] = useState<FeedRide[]>(initial.rides);
  const [page, setPage] = useState(initial.current_page);
  const [pending, startTransition] = useTransition();
  const hasMore = page < initial.total_pages;

  function loadMore() {
    startTransition(async () => {
      try {
        const next = await listRides(clientApi(), { ...query, page: page + 1, per: initial.per_page });
        setRides((current) => [...current, ...next.rides.filter((r) => !current.some((c) => c.id === r.id))]);
        setPage(next.current_page);
      } catch {
        toast.error("Could not load more stories.");
      }
    });
  }

  return (
    <>
      <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 [&>*]:mb-6">
        {rides.map((ride) => (
          <StoryCard key={ride.id} ride={ride} />
        ))}
      </div>
      <div className="mt-6 flex flex-col items-center gap-3 text-sm text-muted-foreground">
        <span>
          Showing {rides.length} of {pluralize(initial.total_count, "story", "stories")}
        </span>
        {hasMore && (
          <Button variant="outline" size="lg" onClick={loadMore} disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            Load more stories
          </Button>
        )}
      </div>
    </>
  );
}
