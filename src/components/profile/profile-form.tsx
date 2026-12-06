"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { profileChanged } from "@/app/actions";
import { PlaceAutocomplete } from "@/components/maps/place-autocomplete";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { clientApi } from "@/lib/api/client";
import { type ProfileUpdate, updateUser } from "@/lib/api/endpoints/users";
import { ApiError } from "@/lib/api/http";
import { USER_GENDERS } from "@/lib/domain";
import type { CurrentUser, Place } from "@/lib/types";

const handle = z.string().trim().max(100, "At most 100 characters.");

const schema = z.object({
  username: z
    .string()
    .trim()
    .min(2, "At least 2 characters.")
    .max(40, "At most 40 characters.")
    .regex(/^[A-Za-z\d_-]+$/, "Letters, numbers, - and _ only."),
  gender: z.string(),
  location: z.custom<Place>().nullable(),
  about_you: z.string().max(5000, "Keep it under 5,000 characters."),
  languages: z.string().trim().max(255, "At most 255 characters."),
  trustroots: handle,
  cs_user: handle,
  be_welcome_user: handle,
});
type Values = z.infer<typeof schema>;

function homeOf(user: CurrentUser): Place | null {
  const { lat, lng, city, country, country_code, formatted_address } = user.location;
  if (typeof lat !== "number" || typeof lng !== "number") return null;
  return {
    lat,
    lng,
    name: city || formatted_address || country || "Home",
    city: city ?? "",
    country: country ?? "",
    country_code: country_code ?? "",
    formatted_address: formatted_address ?? "",
    place_id: "",
  };
}

const FIELD_ERRORS: Record<string, keyof Values> = { username: "username", languages: "languages" };

/** Edit your own profile: name, home, about you and hospitality accounts. */
export function ProfileForm({ user }: { user: CurrentUser }) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      username: user.username,
      gender: user.gender ?? "",
      location: homeOf(user),
      about_you: user.about_you ?? "",
      languages: user.languages ?? "",
      trustroots: user.trustroots ?? "",
      cs_user: user.cs_user ?? "",
      be_welcome_user: user.be_welcome_user ?? "",
    },
  });
  const { errors, isSubmitting, isDirty } = form.formState;
  const username = useWatch({ control: form.control, name: "username" });

  async function onSubmit({ location, ...values }: Values) {
    setSubmitError(null);
    const payload: ProfileUpdate = {
      ...values,
      about_you: values.about_you.trim(),
      ...(location
        ? {
            lat: location.lat,
            lng: location.lng,
            city: location.city,
            country: location.country,
            country_code: location.country_code,
            formatted_address: location.formatted_address || location.name,
          }
        : { lat: null, lng: null, city: "", country: "", country_code: "", formatted_address: "" }),
    };
    try {
      const saved = await updateUser(clientApi(), user.username, payload);
      await profileChanged(user.username, saved.username);
      form.reset({ ...values, location, username: saved.username });
      toast.success("Profile saved.");
      if (saved.username !== user.username) router.push(`/hitchhikers/${encodeURIComponent(saved.username)}`);
      else router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, messages] of Object.entries(error.fieldErrors)) {
          const name = FIELD_ERRORS[field];
          if (name) form.setError(name, { message: `${field.replace("_", " ")} ${messages.join(", ")}` });
        }
        setSubmitError(error.messages.join(" "));
      } else {
        setSubmitError("Could not save your profile. Please try again.");
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="rounded-2xl border bg-card p-5 sm:p-6">
        <FieldSet>
          <FieldLegend className="font-heading text-xl">You</FieldLegend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field data-invalid={!!errors.username}>
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input
                id="username"
                autoComplete="username"
                aria-invalid={!!errors.username}
                {...form.register("username")}
              />
              <FieldDescription>Your profile address: /hitchhikers/{username || "…"}</FieldDescription>
              <FieldError errors={[errors.username]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="gender">Gender</FieldLabel>
              <Controller
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="gender" className="w-full">
                      <SelectValue placeholder="Prefer not to say" />
                    </SelectTrigger>
                    <SelectContent>
                      {USER_GENDERS.map((g) => (
                        <SelectItem key={g.value} value={g.value}>
                          {g.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldDescription>Used for the gender balance in the statistics.</FieldDescription>
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="location">Home</FieldLabel>
              <Controller
                control={form.control}
                name="location"
                render={({ field }) => (
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <PlaceAutocomplete
                        id="location"
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Your city or country"
                      />
                    </div>
                    {field.value && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => field.onChange(null)}
                        aria-label="Remove home"
                      >
                        <X />
                      </Button>
                    )}
                  </div>
                )}
              />
              <FieldDescription>Shown on your profile, and where the map starts when you log a trip.</FieldDescription>
            </Field>
          </div>
        </FieldSet>
      </div>

      <div className="rounded-2xl border bg-card p-5 sm:p-6">
        <FieldSet>
          <FieldLegend className="font-heading text-xl">About you</FieldLegend>
          <Field data-invalid={!!errors.about_you}>
            <FieldLabel htmlFor="about_you">Introduce yourself</FieldLabel>
            <Textarea
              id="about_you"
              rows={6}
              placeholder="How did you start hitchhiking? Where do you want to go next?"
              className="min-h-36"
              {...form.register("about_you")}
            />
            <FieldDescription>Markdown works here: **bold**, _italic_, lists and links.</FieldDescription>
            <FieldError errors={[errors.about_you]} />
          </Field>
          <Field data-invalid={!!errors.languages}>
            <FieldLabel htmlFor="languages">Languages</FieldLabel>
            <Input id="languages" placeholder="e.g. German, English, a bit of Polish" {...form.register("languages")} />
            <FieldError errors={[errors.languages]} />
          </Field>
        </FieldSet>
      </div>

      <div className="rounded-2xl border bg-card p-5 sm:p-6">
        <FieldSet>
          <FieldLegend className="font-heading text-xl">Hospitality networks</FieldLegend>
          <FieldDescription>Your usernames there, so other travellers can find you.</FieldDescription>
          <div className="grid gap-5 sm:grid-cols-3">
            {(
              [
                ["trustroots", "Trustroots"],
                ["cs_user", "Couchsurfing"],
                ["be_welcome_user", "BeWelcome"],
              ] as const
            ).map(([name, label]) => (
              <Field key={name} data-invalid={!!errors[name]}>
                <FieldLabel htmlFor={name}>{label}</FieldLabel>
                <Input id={name} autoComplete="off" {...form.register(name)} />
                <FieldError errors={[errors[name]]} />
              </Field>
            ))}
          </div>
        </FieldSet>
      </div>

      {submitError && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {submitError}
        </p>
      )}
      <Button type="submit" size="lg" disabled={isSubmitting || !isDirty}>
        {isSubmitting && <Loader2 className="animate-spin" />} Save profile
      </Button>
    </form>
  );
}
