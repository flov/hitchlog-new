/* eslint-disable @next/next/no-img-element -- tiny static SVGs from /public/flags */
import { countryName } from "@/lib/geo/countries";
import { cn } from "@/lib/utils";

/** SVG flag from /public/flags (country-flag-icons, 3:2). */
export function Flag({
  code,
  className,
  title,
}: {
  code: string | null | undefined;
  className?: string;
  title?: string;
}) {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return null;
  const upper = code.toUpperCase();
  const name = title ?? countryName(upper);
  return (
    <img
      src={`/flags/${upper}.svg`}
      alt={name}
      title={name}
      loading="lazy"
      className={cn("inline-block h-3.5 w-auto shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgb(0_0_0/0.08)]", className)}
    />
  );
}
