"use client";

import { CalendarDays, Camera, Shuffle, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Flag } from "@/components/common/flag";
import { TagPicker } from "@/components/stories/tag-picker";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { EXPERIENCES, VEHICLES } from "@/lib/domain";
import { formatDate } from "@/lib/format";
import { countryName } from "@/lib/geo/countries";
import { STORY_SORTS, storyParams } from "@/lib/story-query";
import type { RideFeedQuery, Tag } from "@/lib/types";
import { cn } from "@/lib/utils";

const ANY = "any";

/** Filter bar for /stories. Every filter lives in the URL. */
export function StoryFilters({ query, tags, countries }: { query: RideFeedQuery; tags: Tag[]; countries: string[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const active = !!(query.tag || query.experience || query.vehicle || query.country || query.photo || query.day);

  function update(change: Partial<RideFeedQuery>) {
    const next = { ...query, ...change };
    const params = storyParams(next).toString();
    startTransition(() => router.replace(params ? `/stories?${params}` : "/stories", { scroll: false }));
  }

  const select = (value: string) => (value === ANY ? undefined : value);

  return (
    <div className={cn("space-y-4 transition-opacity", pending && "opacity-60")}>
      <div className="flex flex-wrap items-center gap-2">
        <TagPicker value={query.tag} onChange={(tag) => update({ tag })} popular={tags} />

        <Select
          value={query.experience ?? ANY}
          onValueChange={(v) => update({ experience: select(v) as RideFeedQuery["experience"] })}
        >
          <SelectTrigger className="w-40" aria-label="Experience">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Any experience</SelectItem>
            {EXPERIENCES.map((e) => (
              <SelectItem key={e.value} value={e.value}>
                <e.icon /> {e.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={query.vehicle ?? ANY}
          onValueChange={(v) => update({ vehicle: select(v) as RideFeedQuery["vehicle"] })}
        >
          <SelectTrigger className="w-36" aria-label="Vehicle">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Any vehicle</SelectItem>
            {VEHICLES.map((v) => (
              <SelectItem key={v.value} value={v.value}>
                <v.icon /> {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={query.country ?? ANY} onValueChange={(v) => update({ country: select(v) })}>
          <SelectTrigger className="w-44" aria-label="Country">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Any country</SelectItem>
            {countries.map((code) => (
              <SelectItem key={code} value={code}>
                <Flag code={code} /> {countryName(code)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Toggle
          variant="outline"
          pressed={!!query.photo}
          onPressedChange={(photo) => update({ photo: photo || undefined })}
          aria-label="Only stories with photos"
        >
          <Camera /> With photos
        </Toggle>

        {query.day && (
          <Button variant="secondary" onClick={() => update({ day: undefined })} aria-label="Remove the day filter">
            <CalendarDays /> On {formatDate(`2000-${query.day}T00:00:00Z`, "d MMMM")} <X />
          </Button>
        )}

        {active && (
          <Button
            variant="ghost"
            onClick={() =>
              update({
                tag: undefined,
                experience: undefined,
                vehicle: undefined,
                country: undefined,
                photo: undefined,
                day: undefined,
              })
            }
          >
            <X /> Clear filters
          </Button>
        )}

        <div className="ml-auto flex items-center gap-2">
          <Select
            value={query.sort ?? "newest"}
            onValueChange={(v) => update({ sort: v as RideFeedQuery["sort"], seed: undefined })}
          >
            <SelectTrigger className="w-40" aria-label="Sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {STORY_SORTS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {query.sort === "mix" && (
            <Button variant="outline" onClick={() => update({ seed: Math.random().toString(36).slice(2, 8) })}>
              <Shuffle /> Shuffle
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {tags.slice(0, 16).map((tag) => (
          <button
            key={tag.name}
            type="button"
            onClick={() => update({ tag: query.tag === tag.name ? undefined : tag.name })}
            aria-pressed={query.tag === tag.name}
            className={cn(
              "rounded-full border bg-card px-3 py-1 text-sm transition-colors hover:border-signal",
              query.tag === tag.name && "border-signal bg-signal text-signal-foreground",
            )}
          >
            #{tag.name}
          </button>
        ))}
      </div>
    </div>
  );
}
