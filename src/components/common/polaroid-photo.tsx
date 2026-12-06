"use client";

import Image from "next/image";

import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { photoUrl } from "@/lib/format";
import type { Photo } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * A ride photo in a polaroid frame; opens the full image in a dialog.
 * `featured` shows the full-size photo uncropped, as wide as its container allows.
 */
export function PolaroidPhoto({
  photo,
  caption,
  alt,
  className,
  tilt = -2,
  featured = false,
}: {
  photo: Photo;
  caption?: string | null;
  alt: string;
  className?: string;
  tilt?: number;
  featured?: boolean;
}) {
  const small = photoUrl(photo.small.url);
  const large = photoUrl(photo.url);
  if (!small || !large) return null;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className={cn(
            "polaroid relative block text-left transition-transform hover:rotate-0",
            featured ? "w-fit max-w-full" : "w-full max-w-sm",
            className,
          )}
          style={{ rotate: `${tilt}deg` }}
        >
          {featured ? (
            <Image
              src={large}
              alt={alt}
              width={800}
              height={600}
              sizes="(min-width: 1024px) 600px, 90vw"
              className="block h-auto max-h-[34rem] w-auto max-w-full bg-neutral-200"
            />
          ) : (
            <span className="relative block aspect-[4/3] overflow-hidden bg-neutral-200">
              <Image src={small} alt={alt} fill sizes="400px" className="object-cover" />
            </span>
          )}
          {caption && (
            <span className="absolute right-3 bottom-2 left-3 truncate font-heading text-sm text-neutral-700 italic">
              {caption}
            </span>
          )}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl border-0 bg-transparent p-0 shadow-none sm:max-w-3xl">
        <DialogTitle className="sr-only">{caption || alt}</DialogTitle>
        <div className="polaroid">
          <div className="relative aspect-[4/3] w-full bg-neutral-200">
            <Image src={large} alt={alt} fill sizes="800px" className="object-contain" />
          </div>
          {caption && <p className="mt-3 text-center font-heading text-lg text-neutral-700 italic">{caption}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
