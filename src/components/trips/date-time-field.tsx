"use client";

import { format, parseISO } from "date-fns";
import { CalendarDays } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/**
 * Date (calendar) + time (input) as one wall-clock value "YYYY-MM-DDTHH:mm".
 * Only past dates can be picked: you log a trip after you made it.
 */
export function DateTimeField({
  id,
  value,
  onChange,
  invalid,
  defaultTime = "09:00",
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  defaultTime?: string;
}) {
  const [open, setOpen] = useState(false);
  const [date = "", time = ""] = value ? value.split("T") : [];
  const selected = date ? parseISO(date) : undefined;
  const today = new Date();

  return (
    <div className="flex gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            aria-invalid={invalid}
            className={cn("h-11 flex-1 justify-start gap-2 font-normal", !date && "text-muted-foreground")}
          >
            <CalendarDays className="text-muted-foreground" />
            {selected ? format(selected, "EEE, d MMM yyyy") : "Pick a date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selected}
            defaultMonth={selected ?? today}
            captionLayout="dropdown"
            startMonth={new Date(1980, 0)}
            endMonth={today}
            disabled={{ after: today }}
            onSelect={(day) => {
              if (!day) return;
              onChange(`${format(day, "yyyy-MM-dd")}T${time || defaultTime}`);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
      <Input
        type="time"
        aria-label="Time"
        value={time}
        disabled={!date}
        onChange={(event) => date && onChange(`${date}T${event.target.value || defaultTime}`)}
        className="h-11 w-28"
      />
    </div>
  );
}
