"use client";

import { Check, Loader2, MapPin, Search } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { Flag } from "@/components/common/flag";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { searchPlaces } from "@/lib/geo/osm";
import type { Place } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Place search (Photon / OpenStreetMap) as a combobox. */
export function PlaceAutocomplete({
  id,
  value,
  onChange,
  placeholder = "Search a city or place",
  invalid,
  icon,
}: {
  id?: string;
  value: Place | null;
  onChange: (place: Place) => void;
  placeholder?: string;
  invalid?: boolean;
  icon?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const listId = useId();
  const searching = query.trim().length >= 2;
  const shown = searching ? results : [];

  useEffect(() => {
    if (query.trim().length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        setResults(await searchPlaces(query, controller.signal));
      } catch (error) {
        if ((error as Error).name !== "AbortError") setResults([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-invalid={invalid}
          className={cn(
            "h-11 w-full justify-start gap-2 px-3 text-left font-normal",
            !value && "text-muted-foreground",
          )}
        >
          {icon ?? <MapPin className="text-muted-foreground" />}
          {value ? (
            <span className="flex min-w-0 items-center gap-2">
              <Flag code={value.country_code} />
              <span className="truncate">{value.name}</span>
              {value.country && value.country !== value.name && (
                <span className="truncate text-muted-foreground">{value.country}</span>
              )}
            </span>
          ) : (
            placeholder
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-72 p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput value={query} onValueChange={setQuery} placeholder="Type to search…" />
          <CommandList id={listId}>
            {loading && (
              <div className="flex items-center gap-2 px-3 py-4 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Searching…
              </div>
            )}
            {!loading && searching && <CommandEmpty>No places found.</CommandEmpty>}
            {!loading && !searching && (
              <div className="flex items-center gap-2 px-3 py-4 text-sm text-muted-foreground">
                <Search className="size-4" /> Start typing a place name
              </div>
            )}
            {shown.length > 0 && (
              <CommandGroup>
                {shown.map((place) => (
                  <CommandItem
                    key={`${place.place_id}-${place.lat}`}
                    value={place.place_id}
                    onSelect={() => {
                      onChange(place);
                      setOpen(false);
                      setQuery("");
                    }}
                    className="gap-2"
                  >
                    <Flag code={place.country_code} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{place.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{place.formatted_address}</span>
                    </span>
                    {value?.place_id === place.place_id && <Check className="ml-auto" />}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
