import Link from "next/link";

import { SectionHeading } from "@/components/common/section-heading";
import { Button } from "@/components/ui/button";
import { WorldMap } from "@/components/world-map/world-map";
import { fetchTripsCountByCountry } from "@/lib/api/public";

export async function WhereSection() {
  const data = await fetchTripsCountByCountry();
  if (!data) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <SectionHeading
        kicker="The map"
        title="Where people hitchhike"
        description="Trips started in each country. Hover a country to see how many."
        action={
          <Button variant="outline" asChild>
            <Link href="/statistics">All statistics</Link>
          </Button>
        }
      />
      <WorldMap values={data.trips_count} unit="trips" />
    </section>
  );
}
