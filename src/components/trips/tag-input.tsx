"use client";

import { X } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { clientApi } from "@/lib/api/client";
import { listTags } from "@/lib/api/endpoints/tags";
import type { Tag } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_TAGS = 10;
const normalize = (value: string) => value.trim().replace(/^#/, "").replace(/\s+/g, " ").slice(0, 40);

/** Tags as chips. Enter or comma adds one; existing tags are suggested as you type. */
export function TagInput({
  id,
  value,
  onChange,
}: {
  id?: string;
  value: string[];
  onChange: (tags: string[]) => void;
}) {
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState<Tag[]>([]);
  const [active, setActive] = useState(-1);
  const [focused, setFocused] = useState(false);
  const listId = useId();
  const query = normalize(text);
  const shown = query ? suggestions.filter((s) => !value.includes(s.name)) : [];
  const open = focused && shown.length > 0;

  useEffect(() => {
    if (!query) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const tags = await listTags(clientApi(), query, 8);
        if (!cancelled) {
          setSuggestions(tags);
          setActive(-1);
        }
      } catch {
        // Suggestions are optional.
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  function add(raw: string) {
    const tag = normalize(raw);
    if (tag && !value.some((t) => t.toLowerCase() === tag.toLowerCase()) && value.length < MAX_TAGS) {
      onChange([...value, tag]);
    }
    setText("");
    setSuggestions([]);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && open) {
      event.preventDefault();
      setActive((i) => (i + 1) % shown.length);
    } else if (event.key === "ArrowUp" && open) {
      event.preventDefault();
      setActive((i) => (i <= 0 ? shown.length - 1 : i - 1));
    } else if (event.key === "Enter" || event.key === ",") {
      if (!text.trim()) return;
      event.preventDefault();
      add(open && active >= 0 ? shown[active].name : text);
    } else if (event.key === "Backspace" && !text && value.length) {
      onChange(value.slice(0, -1));
    } else if (event.key === "Escape") {
      setSuggestions([]);
    }
  }

  return (
    <div className="relative">
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-md border border-input bg-transparent px-2 py-1.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        {value.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-sm">
            #{tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="rounded text-muted-foreground hover:text-foreground"
              aria-label={`Remove tag ${tag}`}
            >
              <X className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={text}
          onChange={(event) => {
            const next = event.target.value;
            if (next.endsWith(",")) add(next.slice(0, -1));
            else setText(next);
          }}
          onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            if (text.trim()) add(text);
          }}
          placeholder={value.length ? "" : "e.g. truck driver, night, police"}
          disabled={value.length >= MAX_TAGS}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          className="min-w-32 flex-1 bg-transparent px-1 py-1 text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-popover p-1 shadow-md"
        >
          {shown.map((tag, index) => (
            <li
              key={tag.name}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseDown={(event) => {
                event.preventDefault();
                add(tag.name);
              }}
              className={cn(
                "flex cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-sm",
                index === active ? "bg-accent" : "hover:bg-accent",
              )}
            >
              #{tag.name}
              <span className="text-xs text-muted-foreground">{tag.count}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
