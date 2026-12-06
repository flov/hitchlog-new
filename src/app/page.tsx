import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { Hero } from "@/components/home/hero";
import { InNumbers } from "@/components/home/in-numbers";
import { LatestTrips, VideoSpotlight } from "@/components/home/latest-trips";
import { StoriesSection } from "@/components/home/stories-section";
import { StoryOfTheDay } from "@/components/home/story-of-the-day";
import { WhereSection } from "@/components/home/where-section";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function SectionSkeleton({ className = "h-96" }: { className?: string }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <Skeleton className={className} />
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<SectionSkeleton className="h-[36rem]" />}>
        <Hero />
      </Suspense>
      <Suspense fallback={<SectionSkeleton />}>
        <StoryOfTheDay />
      </Suspense>
      <Suspense fallback={<SectionSkeleton className="h-80" />}>
        <InNumbers />
      </Suspense>
      <Suspense fallback={<SectionSkeleton />}>
        <StoriesSection />
      </Suspense>
      <Suspense fallback={<SectionSkeleton />}>
        <WhereSection />
      </Suspense>
      <Suspense fallback={<SectionSkeleton className="h-64" />}>
        <LatestTrips />
      </Suspense>
      <Suspense fallback={null}>
        <VideoSpotlight />
      </Suspense>
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-signal px-8 py-14 text-signal-foreground sm:px-14">
          <div className="absolute inset-x-0 bottom-0 h-3 bg-road" aria-hidden />
          <h2 className="max-w-2xl text-4xl font-semibold sm:text-5xl">Back from the road? Log your trip.</h2>
          <p className="mt-4 max-w-xl text-lg opacity-80">
            Draw the route you took, add your rides, and tell the story while you still remember the driver&apos;s name.
          </p>
          <Button size="lg" asChild className="mt-8 h-12 px-6 text-base">
            <Link href="/trips/new">
              Log a trip <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
