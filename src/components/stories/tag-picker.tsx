"use client";

import { Check, Hash, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { clientApi } from "@/lib/api/client";
import { listTags } from "@/lib/api/endpoints/tags";
import type { Tag } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Pick one ride tag: popular tags first, then search as you type. */
export function TagPicker({
  value,
  onChange,
  popular,
}: {
  value: string | undefined;
  onChange: (tag: string | undefined) => void;
  popular: Tag[];
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<Tag[] | null>(null);
  const [loading, setLoading] = useState(false);
  const searching = query.trim().length > 0;
  const options = searching ? (found ?? []) : popular;

  useEffect(() => {
    if (!query.trim()) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const tags = await listTags(clientApi(), query.trim(), 20);
        if (!cancelled) setFound(tags);
      } catch {
        if (!cancelled) setFound([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <div className="flex items-center">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn("justify-start gap-1.5 font-normal", value && "rounded-r-none border-r-0 bg-signal/30")}
          >
            <Hash className="text-muted-foreground" />
            {value ?? "Any tag"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput value={query} onValueChange={setQuery} placeholder="Search tags…" />
            <CommandList>
              {loading && (
                <div className="flex items-center gap-2 px-3 py-3 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> Searching…
                </div>
              )}
              {!loading && <CommandEmpty>No tags found.</CommandEmpty>}
              <CommandGroup heading={searching ? undefined : "Popular"}>
                {options.map((tag) => (
                  <CommandItem
                    key={tag.name}
                    value={tag.name}
                    onSelect={() => {
                      onChange(tag.name);
                      setOpen(false);
                      setQuery("");
                    }}
                  >
                    #{tag.name}
                    <span className="ml-auto text-xs text-muted-foreground">{tag.count}</span>
                    {value === tag.name && <Check />}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {value && (
        <Button
          variant="outline"
          size="icon"
          className="rounded-l-none bg-signal/30"
          onClick={() => onChange(undefined)}
          aria-label={`Remove tag ${value}`}
        >
          <X />
        </Button>
      )}
    </div>
  );
}
