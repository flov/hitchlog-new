import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { SectionHeading } from "@/components/common/section-heading";
import { StoryCard } from "@/components/stories/story-card";
import { Button } from "@/components/ui/button";
import { fetchRideFeed, fetchTags } from "@/lib/api/public";

export async function StoriesSection() {
  const [feed, tags] = await Promise.all([fetchRideFeed({ story: true, sort: "newest", per: 6 }), fetchTags(14)]);
  if (!feed?.rides.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <SectionHeading
        kicker="From the roadside"
        title="Fresh stories"
        description="Strangers, trucks, long waits and lucky breaks, written by the people who were there."
        action={
          <Button variant="outline" asChild>
            <Link href="/stories">
              All stories <ArrowRight />
            </Link>
          </Button>
        }
      />
      {tags && tags.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Link
              key={tag.name}
              href={`/stories?tag=${encodeURIComponent(tag.name)}`}
              className="rounded-full border bg-card px-3 py-1 text-sm transition-colors hover:border-signal hover:bg-signal hover:text-signal-foreground"
            >
              #{tag.name} <span className="text-muted-foreground">{tag.count}</span>
            </Link>
          ))}
        </div>
      )}
      <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 [&>*]:mb-6">
        {feed.rides.map((ride) => (
          <StoryCard key={ride.id} ride={ride} />
        ))}
      </div>
    </section>
  );
}
