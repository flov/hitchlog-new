import { experienceOf } from "@/lib/domain";
import { cn } from "@/lib/utils";

export function ExperienceBadge({ value, className }: { value: string | null | undefined; className?: string }) {
  const experience = experienceOf(value);
  if (!experience) return null;
  const Icon = experience.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        experience.className,
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {experience.label}
    </span>
  );
}
