"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpen, Camera, Check, ChevronDown, Loader2, MapPin, SquarePlay } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { PhotoDrop } from "@/components/trips/photo-drop";
import { TagInput } from "@/components/trips/tag-input";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { clientApi } from "@/lib/api/client";
import { updateRide } from "@/lib/api/endpoints/rides";
import { ApiError } from "@/lib/api/http";
import { DRIVER_GENDERS, EXPERIENCES, VEHICLES } from "@/lib/domain";
import { photoUrl } from "@/lib/format";
import type { DriverGender, Experience, Ride, Vehicle } from "@/lib/types";
import { cn } from "@/lib/utils";
import { parseYoutubeId } from "@/lib/youtube";

const WAIT_CHIPS = [5, 15, 30, 60, 120];
const DURATION_CHIPS = [0.5, 1, 2, 4];

const schema = z.object({
  title: z.string().max(255, "Keep the title under 255 characters."),
  experience: z.enum(EXPERIENCES.map((e) => e.value) as [Experience, ...Experience[]]),
  vehicle: z.enum(VEHICLES.map((v) => v.value) as [Vehicle, ...Vehicle[]]).nullable(),
  gender: z.enum(DRIVER_GENDERS.map((g) => g.value) as [DriverGender, ...DriverGender[]]).nullable(),
  waiting_time: z.string().regex(/^\d{0,4}$/, "Whole minutes, e.g. 25."),
  duration: z.string().regex(/^(\d{1,3}([.,]\d{1,2})?)?$/, "Hours, e.g. 2.5."),
  story: z.string(),
  photo_caption: z.string().max(255, "Keep the caption under 255 characters."),
  youtube: z
    .string()
    .refine((v) => !v.trim() || !!parseYoutubeId(v), "Paste a YouTube link or an 11-character video ID."),
  tags: z.array(z.string()),
});
type Values = z.infer<typeof schema>;

const valuesOf = (ride: Ride): Values => ({
  title: ride.title ?? "",
  experience: ride.experience ?? "good",
  vehicle: ride.vehicle || null,
  gender: ride.gender || null,
  waiting_time: ride.waiting_time ? String(ride.waiting_time) : "",
  duration: ride.duration ? String(ride.duration) : "",
  story: ride.story ?? "",
  photo_caption: ride.photo_caption ?? "",
  youtube: ride.youtube ?? "",
  tags: ride.tags ?? [],
});

/** What a ride has so far, shown as ticks on the card header. */
function completeness(ride: Ride) {
  return [
    { label: "Story", icon: BookOpen, done: !!ride.story?.trim() },
    { label: "Photo", icon: Camera, done: !!ride.photo },
    { label: "Video", icon: SquarePlay, done: !!ride.youtube },
    { label: "Details", icon: MapPin, done: !!(ride.vehicle || ride.gender || ride.waiting_time) },
  ];
}

export type AfterSave = "stay" | "next";

/** One ride of a trip as an editable card. The form stays mounted while collapsed, so drafts survive. */
export function RideEditor({
  ride,
  position,
  total,
  open,
  onToggle,
  onSaved,
}: {
  ride: Ride;
  /** 1-based place in the trip. Legacy rides may have no `number`. */
  position: number;
  total: number;
  open: boolean;
  onToggle: () => void;
  onSaved: (ride: Ride, then: AfterSave) => void;
}) {
  const [photo, setPhoto] = useState<File | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: valuesOf(ride) });
  const { errors, isDirty, isSubmitting } = form.formState;
  const waiting = useWatch({ control: form.control, name: "waiting_time" });
  const duration = useWatch({ control: form.control, name: "duration" });
  const youtube = useWatch({ control: form.control, name: "youtube" });
  const youtubeId = parseYoutubeId(youtube);
  const currentPhoto = photoUrl(ride.photo?.url);
  const unsaved = isDirty || !!photo;
  // Not `ride-<id>`: the trip page uses those anchors and may stay mounted (hidden) after navigating.
  const prefix = `edit-ride-${ride.id}`;

  async function save(values: Values, then: AfterSave) {
    setSubmitError(null);
    const body = new FormData();
    body.append("title", values.title.trim());
    body.append("experience", values.experience);
    body.append("vehicle", values.vehicle ?? "");
    body.append("gender", values.gender ?? "");
    body.append("waiting_time", values.waiting_time);
    body.append("duration", values.duration.replace(",", "."));
    body.append("story", values.story.trim());
    body.append("photo_caption", values.photo_caption.trim());
    body.append("youtube", parseYoutubeId(values.youtube) ?? "");
    body.append("tag_list", values.tags.join(", "));
    if (photo) body.append("photo", photo);
    try {
      const saved = await updateRide(clientApi(), ride.id, body);
      form.reset(valuesOf(saved));
      setPhoto(null);
      onSaved(saved, then);
    } catch (error) {
      setSubmitError(
        error instanceof ApiError ? error.messages.join(" ") : "Could not save this ride. Please try again.",
      );
    }
  }

  return (
    <li id={prefix} className="relative scroll-mt-24 pb-8 pl-14 sm:pl-16">
      <span
        className={cn(
          "absolute top-4 left-0 grid size-10 place-items-center rounded-full border-[3px] border-road font-mono text-sm font-bold shadow-sm",
          open ? "bg-signal text-signal-foreground" : "bg-card",
        )}
        aria-hidden
      >
        {position}
      </span>

      <div
        className={cn(
          "rounded-2xl border bg-card shadow-sm transition-shadow",
          open && "shadow-md ring-1 ring-road/10",
        )}
      >
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${prefix}-form`}
          className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl px-5 py-4 text-left sm:px-6"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-mono text-xs tracking-wider text-muted-foreground uppercase">
              Ride {position} of {total}
            </span>
            <span
              className={cn(
                "block truncate font-heading text-lg font-semibold",
                !ride.title && "text-muted-foreground",
              )}
            >
              {ride.title || "Untitled ride"}
            </span>
          </span>
          <span className="flex flex-wrap items-center gap-1.5">
            {unsaved && (
              <span className="rounded-full bg-signal/30 px-2 py-0.5 text-xs font-medium">Unsaved changes</span>
            )}
            {completeness(ride).map(({ label, icon: Icon, done }) => (
              <span
                key={label}
                title={`${label}: ${done ? "added" : "not yet"}`}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs",
                  done
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                    : "text-muted-foreground",
                )}
              >
                {done ? <Check className="size-3" /> : <Icon className="size-3" />}
                {label}
              </span>
            ))}
            <ChevronDown
              className={cn("ml-1 size-5 text-muted-foreground transition-transform", open && "rotate-180")}
            />
          </span>
        </button>

        <form
          id={`${prefix}-form`}
          onSubmit={form.handleSubmit((values) => save(values, "stay"))}
          noValidate
          className={cn("border-t", !open && "hidden")}
        >
          <div className="grid gap-8 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
            <div className="space-y-6">
              <Field data-invalid={!!errors.title}>
                <FieldLabel htmlFor={`${prefix}-title`}>Title</FieldLabel>
                <Input
                  id={`${prefix}-title`}
                  placeholder="e.g. The trucker who sang opera"
                  aria-invalid={!!errors.title}
                  className="h-11"
                  {...form.register("title")}
                />
                <FieldError errors={[errors.title]} />
              </Field>

              <Field>
                <FieldLabel id={`${prefix}-experience`}>How was it?</FieldLabel>
                <Controller
                  control={form.control}
                  name="experience"
                  render={({ field }) => (
                    <ToggleGroup
                      type="single"
                      variant="outline"
                      value={field.value}
                      onValueChange={(value) => value && field.onChange(value)}
                      aria-labelledby={`${prefix}-experience`}
                      className="grid w-full grid-cols-5"
                    >
                      {EXPERIENCES.map((e) => (
                        <ToggleGroupItem
                          key={e.value}
                          value={e.value}
                          className="h-auto flex-col gap-1 px-1 py-2.5"
                          // Inline, so it beats the toggle's own data-[state=on] background.
                          style={
                            field.value === e.value
                              ? {
                                  borderColor: e.color,
                                  backgroundColor: `color-mix(in oklch, ${e.color} 22%, transparent)`,
                                }
                              : undefined
                          }
                        >
                          <e.icon className="size-5" />
                          <span className="text-[11px] leading-tight sm:text-xs">{e.label}</span>
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  )}
                />
              </Field>

              <Field>
                <FieldLabel id={`${prefix}-vehicle`}>Vehicle</FieldLabel>
                <Controller
                  control={form.control}
                  name="vehicle"
                  render={({ field }) => (
                    <ToggleGroup
                      type="single"
                      variant="outline"
                      value={field.value ?? ""}
                      onValueChange={(value) => field.onChange(value || null)}
                      aria-labelledby={`${prefix}-vehicle`}
                      className="grid w-full grid-cols-3 sm:grid-cols-6"
                    >
                      {VEHICLES.map((v) => (
                        <ToggleGroupItem
                          key={v.value}
                          value={v.value}
                          className="h-auto flex-col gap-1 py-2.5 data-[state=on]:border-signal data-[state=on]:bg-signal/25"
                        >
                          <v.icon className="size-5" />
                          <span className="text-xs">{v.label}</span>
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  )}
                />
              </Field>

              <Field>
                <FieldLabel id={`${prefix}-gender`}>Who was driving?</FieldLabel>
                <Controller
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <ToggleGroup
                      type="single"
                      variant="outline"
                      value={field.value ?? ""}
                      onValueChange={(value) => field.onChange(value || null)}
                      aria-labelledby={`${prefix}-gender`}
                      className="grid w-full grid-cols-3"
                    >
                      {DRIVER_GENDERS.map((g) => (
                        <ToggleGroupItem
                          key={g.value}
                          value={g.value}
                          className="gap-1.5 py-2.5 data-[state=on]:border-signal data-[state=on]:bg-signal/25"
                        >
                          <g.icon className="size-4" />
                          <span className="text-xs sm:text-sm">
                            <span className="sm:hidden">{g.short}</span>
                            <span className="hidden sm:inline">{g.label}</span>
                          </span>
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  )}
                />
                <FieldDescription>Click again to unselect.</FieldDescription>
              </Field>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field data-invalid={!!errors.waiting_time}>
                  <FieldLabel htmlFor={`${prefix}-waiting`}>Waiting time</FieldLabel>
                  <InputGroup className="h-11">
                    <InputGroupInput
                      id={`${prefix}-waiting`}
                      inputMode="numeric"
                      placeholder="How long at the roadside?"
                      aria-invalid={!!errors.waiting_time}
                      {...form.register("waiting_time")}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>min</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <QuickPicks
                    values={WAIT_CHIPS}
                    current={waiting}
                    format={(m) => (m >= 60 ? `${m / 60} h` : `${m} min`)}
                    onPick={(m) =>
                      form.setValue("waiting_time", String(m), { shouldDirty: true, shouldValidate: true })
                    }
                  />
                  <FieldError errors={[errors.waiting_time]} />
                </Field>
                <Field data-invalid={!!errors.duration}>
                  <FieldLabel htmlFor={`${prefix}-duration`}>Time in the vehicle</FieldLabel>
                  <InputGroup className="h-11">
                    <InputGroupInput
                      id={`${prefix}-duration`}
                      inputMode="decimal"
                      placeholder="How long was the ride?"
                      aria-invalid={!!errors.duration}
                      {...form.register("duration")}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>hours</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <QuickPicks
                    values={DURATION_CHIPS}
                    current={duration.replace(",", ".")}
                    format={(h) => (h < 1 ? "½ h" : `${h} h`)}
                    onPick={(h) => form.setValue("duration", String(h), { shouldDirty: true, shouldValidate: true })}
                  />
                  <FieldError errors={[errors.duration]} />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor={`${prefix}-story`}>Story</FieldLabel>
                <Textarea
                  id={`${prefix}-story`}
                  placeholder="Who picked you up? What did you talk about? What would you tell the next hitchhiker at this spot?"
                  className="min-h-48 font-serif text-base leading-relaxed md:text-base"
                  {...form.register("story")}
                />
                <FieldDescription>
                  Leave a blank line between paragraphs. Stories are what readers come for.
                </FieldDescription>
              </Field>
            </div>

            <div className="space-y-6">
              <Field>
                <FieldLabel>Photo</FieldLabel>
                <PhotoDrop currentUrl={currentPhoto} file={photo} onFile={setPhoto} />
                {photo && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setPhoto(null)}
                    className="w-fit self-start"
                  >
                    {currentPhoto ? "Keep the old photo" : "Don't use this photo"}
                  </Button>
                )}
              </Field>
              {(photo || currentPhoto) && (
                <Field data-invalid={!!errors.photo_caption}>
                  <FieldLabel htmlFor={`${prefix}-caption`}>Caption</FieldLabel>
                  <Input
                    id={`${prefix}-caption`}
                    placeholder="What are we looking at?"
                    aria-invalid={!!errors.photo_caption}
                    {...form.register("photo_caption")}
                  />
                  <FieldError errors={[errors.photo_caption]} />
                </Field>
              )}

              <Field data-invalid={!!errors.youtube}>
                <FieldLabel htmlFor={`${prefix}-youtube`}>YouTube video</FieldLabel>
                <InputGroup className="h-11">
                  <InputGroupAddon>
                    <SquarePlay />
                  </InputGroupAddon>
                  <InputGroupInput
                    id={`${prefix}-youtube`}
                    placeholder="https://youtu.be/…"
                    aria-invalid={!!errors.youtube}
                    {...form.register("youtube")}
                  />
                </InputGroup>
                {youtubeId && !errors.youtube ? (
                  <FieldDescription>
                    Video <span className="font-mono">{youtubeId}</span> ·{" "}
                    <a href={`https://www.youtube.com/watch?v=${youtubeId}`} target="_blank" rel="noreferrer">
                      check it
                    </a>
                  </FieldDescription>
                ) : (
                  <FieldDescription>Filmed the ride or the roadside? Paste the link.</FieldDescription>
                )}
                <FieldError errors={[errors.youtube]} />
              </Field>

              <Field>
                <FieldLabel htmlFor={`${prefix}-tags`}>Tags</FieldLabel>
                <Controller
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <TagInput id={`${prefix}-tags`} value={field.value} onChange={field.onChange} />
                  )}
                />
                <FieldDescription>
                  Readers browse stories by tag. Press Enter or a comma after each one.
                </FieldDescription>
              </Field>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t px-5 py-4 sm:px-6">
            {submitError && (
              <p role="alert" className="mr-auto text-sm text-destructive">
                {submitError}
              </p>
            )}
            <Button type="submit" variant="outline" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" />}
              Save
            </Button>
            <Button type="button" disabled={isSubmitting} onClick={form.handleSubmit((values) => save(values, "next"))}>
              {position < total ? "Save & next ride" : "Save & view trip"}
            </Button>
          </div>
        </form>
      </div>
    </li>
  );
}

function QuickPicks({
  values,
  current,
  format,
  onPick,
}: {
  values: number[];
  current: string;
  format: (value: number) => string;
  onPick: (value: number) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {values.map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => onPick(value)}
          className={cn(
            "rounded-full border px-2.5 py-0.5 text-xs transition-colors hover:border-road",
            Number(current) === value && current !== "" && "border-road bg-signal/30",
          )}
        >
          {format(value)}
        </button>
      ))}
    </div>
  );
}
