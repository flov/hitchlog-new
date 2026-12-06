import { BookOpen, Clock, Flag as FlagIcon, Footprints, Gauge, Hand, Hourglass, Route } from "lucide-react";

import { ChartCard, NoChartData } from "@/components/charts/chart-card";
import { ColumnChart } from "@/components/charts/column-chart";
import { MeterList } from "@/components/charts/meter-list";
import { SegmentedBar } from "@/components/charts/segmented-bar";
import { StatStub } from "@/components/common/stat-stub";
import { WorldMap } from "@/components/world-map/world-map";
import { formatHours, formatMinutes, formatNumber } from "@/lib/format";
import { countryName } from "@/lib/geo/countries";
import {
  ageColumns,
  driverGenderParts,
  experienceRows,
  tableOf,
  total,
  travellingWithRows,
  vehicleRows,
} from "@/lib/stats-rows";
import type { Geomap, Profile } from "@/lib/types";

const COUNTRY = /^[A-Z]{2}$/;
const TOP_COUNTRIES = 8;

/** Personal statistics: tiles, a world map of kilometres and what the rides were like. */
export function ProfileStats({ profile, geomap }: { profile: Profile; geomap: Geomap }) {
  const countries = Object.entries(geomap.distances)
    .filter(([code, km]) => COUNTRY.test(code) && km > 0)
    .sort((a, b) => b[1] - a[1]);
  const countryRows = countries.map(([code, km]) => ({ label: countryName(code), value: km }));
  const drivers = driverGenderParts(profile.driver_genders ?? {});
  const vehicles = vehicleRows(profile.vehicles ?? {});
  const experiences = experienceRows(profile.experiences ?? {});
  const company = travellingWithRows(profile.travelling_with ?? {});
  const ages = ageColumns(profile.age_of_trips ?? []);
  const speed = parseInt(profile.average_speed ?? "", 10);

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatStub icon={Route} label="Distance" value={`${formatNumber(profile.hitchhiked_kms)} km`} />
        <StatStub icon={FlagIcon} label="Countries" value={formatNumber(countries.length)} />
        <StatStub icon={Footprints} label="Trips" value={formatNumber(profile.number_of_trips)} />
        <StatStub icon={Hand} label="Rides" value={formatNumber(profile.number_of_rides)} />
        <StatStub icon={BookOpen} label="Stories" value={formatNumber(profile.number_of_stories)} />
        <StatStub
          icon={Clock}
          label="Typical wait"
          value={profile.average_waiting_time ? formatMinutes(profile.average_waiting_time) : "–"}
          hint="average per ride"
        />
        <StatStub icon={Gauge} label="Speed" value={speed > 0 ? `${speed} km/h` : "–"} hint="door to door" />
        <StatStub
          icon={Hourglass}
          label="Trip length"
          value={profile.average_trip_duration_hours ? formatHours(profile.average_trip_duration_hours) : "–"}
          hint="average on the road"
        />
      </div>

      {countries.length > 0 && (
        <section aria-labelledby="profile-map" className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="rounded-2xl border bg-card p-4 sm:p-6">
            <h2 id="profile-map" className="font-heading text-2xl font-semibold">
              {formatNumber(countries.length)} {countries.length === 1 ? "country" : "countries"} by thumb
            </h2>
            <WorldMap values={Object.fromEntries(countries)} unit="km" className="mt-4" />
          </div>
          <ChartCard
            title="Most kilometres"
            description={
              countries.length > TOP_COUNTRIES ? `Top ${TOP_COUNTRIES} of ${countries.length} countries` : undefined
            }
            table={tableOf(countryRows, ["Country", "km"])}
          >
            <MeterList rows={countryRows.slice(0, TOP_COUNTRIES)} unit="km" />
          </ChartCard>
        </section>
      )}

      <section aria-labelledby="profile-rides">
        <h2 id="profile-rides" className="font-heading text-2xl font-semibold">
          What the rides were like
        </h2>
        <div className="mt-6 grid items-start gap-6 md:grid-cols-2">
          <ChartCard title="Who was driving" table={tableOf(drivers, ["Driver", "Rides"])}>
            {total(drivers) ? <SegmentedBar parts={drivers} unit="rides" /> : <NoChartData />}
          </ChartCard>
          <ChartCard title="Vehicles" table={tableOf(vehicles, ["Vehicle", "Rides"])}>
            {vehicles.length ? <MeterList rows={vehicles} unit="rides" /> : <NoChartData />}
          </ChartCard>
          <ChartCard
            title="How the rides went"
            description="Rides count as good unless the hitchhiker picked something else."
            table={tableOf(experiences, ["Experience", "Rides"])}
          >
            {total(experiences) ? <MeterList rows={experiences} unit="rides" /> : <NoChartData />}
          </ChartCard>
          <ChartCard title="Travelling with" table={tableOf(company, ["Company", "Trips"])}>
            {total(company) ? <MeterList rows={company} unit="trips" /> : <NoChartData />}
          </ChartCard>
          {ages.length > 1 && (
            <ChartCard
              title="Trips by age"
              className="md:col-span-2"
              table={tableOf(
                ages.filter((c) => c.value > 0),
                ["Age", "Trips"],
              )}
            >
              <ColumnChart columns={ages} unit="trips" labelEvery={ages.length > 24 ? 5 : 2} />
            </ChartCard>
          )}
        </div>
      </section>
    </div>
  );
}
