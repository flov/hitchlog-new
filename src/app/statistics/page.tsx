import { BookOpen, Camera, Flag as FlagIcon, Footprints, Hand, Route, SquarePlay, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ChartCard, NoChartData } from "@/components/charts/chart-card";
import { ColumnChart } from "@/components/charts/column-chart";
import { MeterList } from "@/components/charts/meter-list";
import { SegmentedBar } from "@/components/charts/segmented-bar";
import { SectionHeading } from "@/components/common/section-heading";
import { StatStub } from "@/components/common/stat-stub";
import { Leaderboards } from "@/components/profile/leaderboards";
import { Skeleton } from "@/components/ui/skeleton";
import { WorldMap } from "@/components/world-map/world-map";
import { fetchAgeForTrips, fetchCountryMap, fetchOverview, fetchUsersByGender } from "@/lib/api/public";
import { percent } from "@/lib/chart";
import { formatHours, formatMinutes, formatNumber } from "@/lib/format";
import {
  ageColumns,
  driverGenderParts,
  experienceRows,
  tableOf,
  total,
  travellingWithRows,
  vehicleRows,
} from "@/lib/stats-rows";
import type { CountryMap, StatisticsOverview } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Statistics",
  description:
    "How long hitchhikers wait, who stops for them, how far they get: numbers from more than ten thousand logged trips.",
};

export default function StatisticsPage({ searchParams }: PageProps<"/statistics">) {
  return (
    <>
      <header className="paper border-b">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold tracking-[0.18em] text-terracotta uppercase">The data</p>
          <h1 className="mt-2 text-5xl font-semibold sm:text-6xl">Hitchhiking in numbers</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Since 2008 hitchhikers have logged their trips here, ride by ride. This is what all of it adds up to.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-7xl space-y-20 px-4 py-12 sm:px-6">
        <Suspense fallback={<SectionsSkeleton />}>
          <Overview />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-[32rem] rounded-2xl" />}>
          {searchParams.then((query) => (
            <MapSection metric={typeof query.map === "string" ? query.map : "trips"} />
          ))}
        </Suspense>
        <section aria-labelledby="people">
          <SectionHeading kicker="The people" title={<span id="people">Who logged the most</span>} />
          <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
            <Leaderboards />
          </Suspense>
        </section>
      </div>
    </>
  );
}

async function Overview() {
  const [overview, genders, ages] = await Promise.all([fetchOverview(), fetchUsersByGender(), fetchAgeForTrips()]);
  if (!overview) return <NoChartData>The statistics are not available right now. Please try again later.</NoChartData>;
  const hitchhikers = [
    { label: "Female", value: genders?.find((g) => g.label === "female")?.value ?? 0 },
    { label: "Male", value: genders?.find((g) => g.label === "male")?.value ?? 0 },
    { label: "Non-binary", value: genders?.find((g) => g.label === "non-binary")?.value ?? 0 },
  ];
  const ageCols = ageColumns((ages ?? []).map((a) => [Number(a.age), a.trips_count]));

  return (
    <>
      <Totals totals={overview.totals} />
      <Waiting waiting={overview.waiting_time} />

      <section aria-labelledby="who-stops">
        <SectionHeading
          kicker="At the roadside"
          title={<span id="who-stops">Who stops</span>}
          description="From rides where the hitchhiker noted the driver or the vehicle."
        />
        <div className="grid items-start gap-6 md:grid-cols-2">
          <ChartCard
            title="Who was driving"
            description={`${formatNumber(total(driverGenderParts(overview.driver_genders)))} rides`}
            table={tableOf(driverGenderParts(overview.driver_genders), ["Driver", "Rides"])}
          >
            <SegmentedBar parts={driverGenderParts(overview.driver_genders)} unit="rides" />
          </ChartCard>
          <ChartCard
            title="Vehicles"
            description={`${formatNumber(total(vehicleRows(overview.vehicles)))} rides`}
            table={tableOf(vehicleRows(overview.vehicles), ["Vehicle", "Rides"])}
          >
            <MeterList rows={vehicleRows(overview.vehicles)} unit="rides" />
          </ChartCard>
        </div>
      </section>

      <section aria-labelledby="who-hitchhikes">
        <SectionHeading kicker="With the thumb out" title={<span id="who-hitchhikes">Who hitchhikes</span>} />
        <div className="grid items-start gap-6 md:grid-cols-2">
          <ChartCard
            title="Hitchhikers"
            description="Share of hitchhikers who gave their gender"
            table={{ columns: ["Gender", "Share"], rows: hitchhikers.map((h) => [h.label, `${h.value}%`]) }}
          >
            {total(hitchhikers) ? <SegmentedBar parts={hitchhikers} unit="%" /> : <NoChartData />}
          </ChartCard>
          <ChartCard
            title="Travelling with"
            description={`${formatNumber(total(travellingWithRows(overview.travelling_with)))} trips`}
            table={tableOf(travellingWithRows(overview.travelling_with), ["Company", "Trips"])}
          >
            <MeterList rows={travellingWithRows(overview.travelling_with)} unit="trips" />
          </ChartCard>
          {ageCols.length > 1 && (
            <ChartCard
              title="Age on the road"
              description="Trips by the hitchhiker's age at the time"
              className="md:col-span-2"
              table={tableOf(
                ageCols.filter((c) => c.value > 0),
                ["Age", "Trips"],
              )}
            >
              <ColumnChart columns={ageCols} unit="trips" labelEvery={5} />
            </ChartCard>
          )}
        </div>
      </section>

      <section aria-labelledby="on-the-road">
        <SectionHeading kicker="On the way" title={<span id="on-the-road">How it went</span>} />
        <div className="grid gap-6 md:grid-cols-2">
          <ChartCard
            title="Experiences"
            description="Rides where the hitchhiker wrote something down. Untouched rides count as good, so they are left out."
            table={tableOf(experienceRows(overview.experiences), ["Experience", "Rides"])}
          >
            <MeterList rows={experienceRows(overview.experiences)} unit="rides" />
          </ChartCard>
          <div className="grid grid-cols-2 content-start gap-3">
            <StatStub
              label="Typical trip"
              value={overview.trip_duration.median_hours ? formatHours(overview.trip_duration.median_hours) : "–"}
              hint="median, door to door"
            />
            <StatStub
              label="Average trip"
              value={overview.trip_duration.average_hours ? formatHours(overview.trip_duration.average_hours) : "–"}
              hint="pulled up by multi-day trips"
            />
            <StatStub
              label="Typical speed"
              value={overview.speed.median_kmh ? `${Math.round(overview.speed.median_kmh)} km/h` : "–"}
              hint="median, waiting included"
            />
            <StatStub
              label="Average speed"
              value={overview.speed.average_kmh ? `${Math.round(overview.speed.average_kmh)} km/h` : "–"}
              hint={`over ${formatNumber(overview.speed.trips)} trips`}
            />
          </div>
        </div>
      </section>
    </>
  );
}

function Totals({ totals }: { totals: StatisticsOverview["totals"] }) {
  return (
    <section aria-label="Totals" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <StatStub icon={Route} label="Kilometres" value={formatNumber(totals.km)} />
      <StatStub icon={Footprints} label="Trips" value={formatNumber(totals.trips)} />
      <StatStub icon={Hand} label="Rides" value={formatNumber(totals.rides)} />
      <StatStub icon={Users} label="Hitchhikers" value={formatNumber(totals.hitchhikers)} />
      <StatStub icon={FlagIcon} label="Countries" value={formatNumber(totals.countries)} />
      <StatStub icon={BookOpen} label="Stories" value={formatNumber(totals.stories)} />
      <StatStub icon={Camera} label="Photos" value={formatNumber(totals.photos)} />
      <StatStub icon={SquarePlay} label="Videos" value={formatNumber(totals.videos)} />
    </section>
  );
}

const bucketLabel = ({ min, max }: { min: number; max: number }) =>
  max <= 60 ? `${min}–${max}` : max <= 240 ? `${(min - 1) / 60}–${max / 60} h` : `${(min - 1) / 60} h+`;

function Waiting({ waiting }: { waiting: StatisticsOverview["waiting_time"] }) {
  const columns = waiting.buckets.map((b) => ({ label: bucketLabel(b), value: b.rides }));
  const overAnHour = waiting.buckets.filter((b) => b.min > 60).reduce((sum, b) => sum + b.rides, 0);
  return (
    <section aria-labelledby="waiting">
      <SectionHeading
        kicker="Thumb out"
        title={<span id="waiting">How long you wait</span>}
        description={
          waiting.median_minutes
            ? `Half of all rides stopped within ${formatMinutes(waiting.median_minutes)}. A few very long waits pull the average up to ${formatMinutes(Math.round(waiting.average_minutes ?? 0))}.`
            : undefined
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ChartCard
          title="Waiting time"
          description={`Minutes at the roadside, ${formatNumber(waiting.rides)} rides`}
          table={tableOf(columns, ["Minutes", "Rides"])}
        >
          <ColumnChart columns={columns} unit="rides" height={220} />
        </ChartCard>
        <div className="grid grid-cols-2 content-start gap-3 lg:grid-cols-1">
          <StatStub
            label="Median wait"
            value={waiting.median_minutes ? formatMinutes(waiting.median_minutes) : "–"}
            hint="half the rides came sooner"
          />
          <StatStub
            label="Average wait"
            value={waiting.average_minutes ? formatMinutes(Math.round(waiting.average_minutes)) : "–"}
          />
          <StatStub
            label="Over an hour"
            value={`${percent(overAnHour, waiting.rides)}%`}
            hint={`${formatNumber(overAnHour)} rides`}
            className="col-span-2 lg:col-span-1"
          />
        </div>
      </div>
    </section>
  );
}

/** Rides of a country need this many with a vehicle before its truck share is shown. */
const MIN_RIDES = 30;

const METRICS = [
  { key: "trips", label: "Trips", unit: "trips started", values: (m: CountryMap) => m.trips_count ?? {} },
  { key: "stories", label: "Stories", unit: "stories", values: (m: CountryMap) => m.stories ?? {} },
  { key: "photos", label: "Photos", unit: "photos", values: (m: CountryMap) => m.photos ?? {} },
  {
    key: "trucks",
    label: "Trucks",
    unit: "of rides in a truck",
    percent: true,
    values: (m: CountryMap) =>
      Object.fromEntries(
        Object.entries(m.rides_with_vehicle ?? {})
          .filter(([, rides]) => rides >= MIN_RIDES)
          .map(([code, rides]) => [code, percent(m.truck?.[code] ?? 0, rides)]),
      ),
  },
] as const;

async function MapSection({ metric }: { metric: string }) {
  const data = await fetchCountryMap();
  if (!data) return null;
  const active = METRICS.find((m) => m.key === metric) ?? METRICS[0];
  return (
    <section id="map" aria-labelledby="map-title" className="scroll-mt-24">
      <SectionHeading
        kicker="The map"
        title={<span id="map-title">Where it happened</span>}
        description={
          "percent" in active
            ? `Share of rides in a truck, for countries with at least ${MIN_RIDES} rides that name the vehicle.`
            : `${active.label} per country. Hover a country for the number.`
        }
      />
      <nav aria-label="Map layer" className="mb-4 inline-flex flex-wrap rounded-lg border bg-card p-1">
        {METRICS.map((m) => (
          <Link
            key={m.key}
            href={`/statistics?map=${m.key}#map`}
            scroll={false}
            aria-current={m.key === active.key ? "true" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm transition-colors",
              m.key === active.key ? "bg-secondary font-medium" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {m.label}
          </Link>
        ))}
      </nav>
      <div className="rounded-2xl border bg-card p-4 sm:p-6">
        <WorldMap
          values={active.values(data)}
          unit={active.unit}
          formatValue={"percent" in active ? "percent" : "number"}
        />
      </div>
    </section>
  );
}

function SectionsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-2xl" />
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  );
}
