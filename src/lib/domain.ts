import {
  Motorbike,
  Bus,
  Car,
  Frown,
  Laugh,
  Meh,
  Plane,
  Ship,
  Smile,
  Angry,
  Truck,
  Mars,
  Venus,
  VenusAndMars,
  type LucideIcon,
} from "lucide-react";

import type { DriverGender, Experience, ExperienceKey, UserGender, Vehicle } from "@/lib/types";

// One source of truth for the hitchhiking vocabulary (values match the Rails
// constants Ride::EXPERIENCES, Ride::VEHICLES and Ride::GENDER).

export const EXPERIENCES: {
  value: Experience;
  key: ExperienceKey;
  label: string;
  icon: LucideIcon;
  /** Tailwind classes for a badge/pill. */
  className: string;
  /** Solid colour for charts and dots. */
  color: string;
}[] = [
  {
    value: "very good",
    key: "very_good",
    label: "Very good",
    icon: Laugh,
    className: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
    color: "oklch(0.62 0.15 158)",
  },
  {
    value: "good",
    key: "good",
    label: "Good",
    icon: Smile,
    className: "bg-lime-100 text-lime-900 dark:bg-lime-950 dark:text-lime-200",
    color: "oklch(0.72 0.17 128)",
  },
  {
    value: "neutral",
    key: "neutral",
    label: "Neutral",
    icon: Meh,
    className: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
    color: "oklch(0.8 0.15 80)",
  },
  {
    value: "bad",
    key: "bad",
    label: "Bad",
    icon: Frown,
    className: "bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200",
    color: "oklch(0.68 0.17 50)",
  },
  {
    value: "very bad",
    key: "very_bad",
    label: "Very bad",
    icon: Angry,
    className: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200",
    color: "oklch(0.58 0.2 27)",
  },
];

export const experienceOf = (value: string | null | undefined) =>
  EXPERIENCES.find((e) => e.value === value || e.key === value);

export const VEHICLES: { value: Vehicle; label: string; icon: LucideIcon }[] = [
  { value: "car", label: "Car", icon: Car },
  { value: "truck", label: "Truck", icon: Truck },
  { value: "bus", label: "Bus", icon: Bus },
  { value: "motorcycle", label: "Motorcycle", icon: Motorbike },
  { value: "boat", label: "Boat", icon: Ship },
  { value: "plane", label: "Plane", icon: Plane },
];

export const vehicleOf = (value: string | null | undefined) => VEHICLES.find((v) => v.value === value);

export const DRIVER_GENDERS: { value: DriverGender; label: string; short: string; icon: LucideIcon }[] = [
  { value: "female", label: "Female driver", short: "Female", icon: Venus },
  { value: "male", label: "Male driver", short: "Male", icon: Mars },
  { value: "mixed", label: "Mixed group", short: "Mixed", icon: VenusAndMars },
];

export const driverGenderOf = (value: string | null | undefined) => DRIVER_GENDERS.find((g) => g.value === value);

export const USER_GENDERS: { value: UserGender; label: string }[] = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "non-binary", label: "Non-binary" },
];

/** trips.travelling_with: number of companions. */
export const TRAVELLING_WITH: { value: number; label: string; people: number }[] = [
  { value: 0, label: "Alone", people: 1 },
  { value: 1, label: "In a pair", people: 2 },
  { value: 2, label: "Three of us", people: 3 },
  { value: 3, label: "Four of us", people: 4 },
];

export const travellingWithLabel = (value: number | null | undefined) =>
  TRAVELLING_WITH.find((t) => t.value === value)?.label ?? (value && value > 3 ? `${value + 1} of us` : "Alone");

export const MAX_RIDES = 30;
