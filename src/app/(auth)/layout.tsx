import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";

import { fetchOverview, fetchStoryOfTheDay } from "@/lib/api/public";
import { excerpt, formatNumber, placeName } from "@/lib/format";

/** Auth pages: the form card beside a real story from the road. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="paper">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <div className="mx-auto w-full max-w-md rounded-3xl border bg-card p-7 shadow-sm sm:p-9">{children}</div>
        <Suspense fallback={null}>
          <RoadsideQuote />
        </Suspense>
      </div>
    </div>
  );
}

async function RoadsideQuote() {
  await connection();
  const [ride, overview] = await Promise.all([
    fetchStoryOfTheDay(new Date().toISOString().slice(0, 10)),
    fetchOverview(),
  ]);
  if (!ride?.story) return null;
  const totals = overview?.totals;
  return (
    <figure className="relative hidden overflow-hidden rounded-3xl bg-road p-10 text-[oklch(0.95_0.01_84)] lg:block">
      <blockquote className="font-heading text-2xl leading-snug italic">
        &ldquo;{excerpt(ride.story, 260)}&rdquo;
      </blockquote>
      <figcaption className="mt-6 text-sm opacity-70">
        {ride.trip.user.username}, hitchhiking from {placeName(ride.trip.origin)} to {placeName(ride.trip.destination)}
      </figcaption>
      <div className="asphalt -mx-10 mt-14 h-1" aria-hidden />
      {totals && (
        <div className="mt-10 grid grid-cols-3 gap-4 text-center">
          {[
            [formatNumber(totals.rides), "rides logged"],
            [formatNumber(totals.stories), "stories"],
            [formatNumber(totals.countries), "countries"],
          ].map(([value, label]) => (
            <div key={label}>
              <div className="font-mono text-2xl font-semibold text-signal">{value}</div>
              <div className="text-xs tracking-wider uppercase opacity-70">{label}</div>
            </div>
          ))}
        </div>
      )}
    </figure>
  );
}
