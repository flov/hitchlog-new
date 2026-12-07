import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { SectionHeading } from "@/components/common/section-heading";
import { StoryCard } from "@/components/stories/story-card";
import { Button } from "@/components/ui/button";
import { fetchOnThisDay } from "@/lib/api/public";
import { formatDate, pluralize } from "@/lib/format";

/** Stories from trips that set off on this calendar day in earlier years. `date` is YYYY-MM-DD (UTC). */
export async function OnThisDay({ date }: { date: string }) {
  const result = await fetchOnThisDay(date);
  if (!result?.rides.length) return null;
  const day = formatDate(`${date}T00:00:00Z`, "d MMMM");

  return (
    <section aria-labelledby="on-this-day" className="mb-12 border-b border-dashed pb-12">
      <SectionHeading
        kicker="On this day"
        title={<span id="on-this-day">{day}, in earlier years</span>}
        description={`Stories from trips that set off on ${day}.`}
        action={
          result.total > result.rides.length && (
            <Button variant="outline" asChild>
              <Link href={`/stories?day=${date.slice(5)}`}>
                All {pluralize(result.total, "story", "stories")} from {day} <ArrowRight />
              </Link>
            </Button>
          )
        }
      />
      <div className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {result.rides.map((ride) => (
          <StoryCard key={ride.id} ride={ride} />
        ))}
      </div>
    </section>
  );
}
