"use client";

import { BookOpen, Camera, Heart, MapPinned, Video, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Flag } from "@/components/common/flag";
import { TagPicker } from "@/components/stories/tag-picker";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { EXPERIENCES } from "@/lib/domain";
import { countryName } from "@/lib/geo/countries";
import { type TripFilters, tripParams } from "@/lib/trip-query";
import type { Experience, Tag } from "@/lib/types";
import { cn } from "@/lib/utils";

const ANY = "any";

/** Filter bar for /trips. Every filter lives in the URL; changing one goes back to page 1. */
export function TripFiltersBar({
  filters,
  tags,
  countries,
}: {
  filters: TripFilters;
  tags: Tag[];
  countries: string[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const active = !!(
    filters.country ||
    filters.experience ||
    filters.story ||
    filters.photo ||
    filters.video ||
    filters.tag ||
    filters.area
  );

  function update(change: Partial<TripFilters>) {
    const params = tripParams({ ...filters, ...change }).toString();
    startTransition(() => router.replace(params ? `/trips?${params}` : "/trips", { scroll: false }));
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-2 transition-opacity", pending && "opacity-60")}>
      <Select value={filters.country ?? ANY} onValueChange={(v) => update({ country: v === ANY ? undefined : v })}>
        <SelectTrigger className="w-48" aria-label="Starting country">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Starting anywhere</SelectItem>
          {countries.map((code) => (
            <SelectItem key={code} value={code}>
              <Flag code={code} /> {countryName(code)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.experience ?? ANY}
        onValueChange={(v) => update({ experience: v === ANY ? undefined : (v as Experience) })}
      >
        <SelectTrigger className="w-44" aria-label="Ride experience">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Any experience</SelectItem>
          {EXPERIENCES.map((e) => (
            <SelectItem key={e.value} value={e.value}>
              <e.icon /> {e.label} ride
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <TagPicker value={filters.tag} onChange={(tag) => update({ tag })} popular={tags} />

      <Toggle variant="outline" pressed={!!filters.story} onPressedChange={(on) => update({ story: on || undefined })}>
        <BookOpen /> Stories
      </Toggle>
      <Toggle variant="outline" pressed={!!filters.photo} onPressedChange={(on) => update({ photo: on || undefined })}>
        <Camera /> Photos
      </Toggle>
      <Toggle variant="outline" pressed={!!filters.video} onPressedChange={(on) => update({ video: on || undefined })}>
        <Video /> Videos
      </Toggle>

      {filters.area && (
        <Button variant="secondary" onClick={() => update({ area: undefined })}>
          <MapPinned /> In map area <X />
        </Button>
      )}

      {active && (
        <Button
          variant="ghost"
          onClick={() =>
            update({
              country: undefined,
              experience: undefined,
              story: undefined,
              photo: undefined,
              video: undefined,
              tag: undefined,
              area: undefined,
            })
          }
        >
          <X /> Clear
        </Button>
      )}

      <Toggle
        variant="outline"
        className="ml-auto"
        pressed={filters.sort === "likes"}
        onPressedChange={(on) => update({ sort: on ? "likes" : undefined })}
      >
        <Heart /> Most liked first
      </Toggle>
    </div>
  );
}
