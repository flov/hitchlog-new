import ReactMarkdown from "react-markdown";

import { cn } from "@/lib/utils";

/** Renders user-written markdown (profile "about you"). Raw HTML is not rendered. */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div
      className={cn(
        "space-y-3 leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_h1]:text-2xl [&_h2]:text-xl [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc",
        className,
      )}
    >
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  );
}

/** Plain-text stories: keep the author's paragraphs. */
export function StoryText({ text, className, dropCap }: { text: string; className?: string; dropCap?: boolean }) {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <div className={cn("space-y-4 leading-relaxed", className)}>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className={cn("whitespace-pre-line", dropCap && index === 0 && "drop-cap")}>
          {paragraph}
        </p>
      ))}
    </div>
  );
}
