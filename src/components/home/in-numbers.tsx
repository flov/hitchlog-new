import { RoadSign } from "@/components/common/stat-stub";
import { fetchOverview } from "@/lib/api/public";
import { formatHours, formatNumber } from "@/lib/format";

const percent = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);

export async function InNumbers() {
  const overview = await fetchOverview();
  if (!overview) return null;
  const { waiting_time, vehicles, driver_genders, trip_duration, totals, speed } = overview;
  const vehicleTotal = Object.values(vehicles).reduce((a, b) => a + b, 0);
  const driverTotal = Object.values(driver_genders).reduce((a, b) => a + b, 0);

  return (
    <section className="border-y bg-secondary/60">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-terracotta uppercase">
            What it is really like
          </p>
          <h2 className="text-4xl font-semibold">Hitchhiking, in numbers</h2>
          <p className="mt-3 text-muted-foreground">
            Measured across {formatNumber(totals.rides)} rides that hitchhikers logged on the way.
          </p>
        </div>
        <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-16 md:grid-cols-5">
          <RoadSign
            value={`${formatNumber(waiting_time.median_minutes ?? 0)}′`}
            label="median wait"
            caption={`Half of all rides came within ${formatNumber(waiting_time.median_minutes ?? 0)} minutes of sticking a thumb out.`}
          />
          <RoadSign
            value={`${percent(vehicles.truck, vehicleTotal)}%`}
            label="in trucks"
            caption="Truck drivers on long hauls are the hitchhiker's best friend."
          />
          <RoadSign
            value={`${percent(driver_genders.female, driverTotal)}%`}
            label="women drivers"
            caption={`${percent(driver_genders.male, driverTotal)}% of rides came from men driving alone, ${percent(driver_genders.mixed, driverTotal)}% from mixed groups.`}
          />
          <RoadSign
            value={formatHours(trip_duration.median_hours).replace(" min", "′")}
            label="median trip"
            caption="From the first thumb to the destination, including every wait."
          />
          <RoadSign
            value={formatNumber(speed.median_kmh ?? 0)}
            label="km/h on average"
            caption="Door-to-door speed, waiting included. Slower than a bus, more interesting."
          />
        </div>
      </div>
    </section>
  );
}
