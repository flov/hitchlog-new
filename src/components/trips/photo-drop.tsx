"use client";

/* eslint-disable @next/next/no-img-element -- local object URLs and API photos of unknown hosts */
import { ImagePlus, Loader2, RefreshCw } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

const MAX_SIDE = 1600;
const ACCEPT = "image/jpeg,image/png,image/gif,image/webp,image/heic";

/** Downscale to at most 1600 px and re-encode as JPEG, so uploads stay small. */
export async function downscaleImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("Could not encode the image.");
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
}

/** Pick or drop one photo. Shows the current photo until a new one is chosen. */
export function PhotoDrop({
  currentUrl,
  file,
  onFile,
}: {
  currentUrl: string | null;
  file: File | null;
  onFile: (file: File | null) => void;
}) {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    // Revoked below; the effect only mirrors the external object URL into state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function take(picked: File | undefined) {
    if (!picked) return;
    if (!picked.type.startsWith("image/")) {
      toast.error("That is not an image. Use a JPEG, PNG or GIF.");
      return;
    }
    setBusy(true);
    try {
      onFile(await downscaleImage(picked));
    } catch {
      toast.error("Could not read this image. Try a JPEG or PNG.");
    } finally {
      setBusy(false);
    }
  }

  const shown = file ? preview : currentUrl;

  return (
    <label
      htmlFor={inputId}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        take(event.dataTransfer.files[0]);
      }}
      className={cn(
        "group relative flex aspect-[4/3] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed bg-muted/40 text-center transition-colors hover:border-signal",
        dragging && "border-signal bg-signal/10",
      )}
    >
      <input
        id={inputId}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        onChange={(event) => {
          take(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      {shown ? (
        <>
          <img src={shown} alt="" className="absolute inset-0 size-full object-cover" />
          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs text-white opacity-90 group-hover:opacity-100">
            <RefreshCw className="size-3.5" /> Replace photo
          </span>
        </>
      ) : (
        <span className="flex flex-col items-center gap-2 p-4 text-sm text-muted-foreground">
          {busy ? <Loader2 className="size-7 animate-spin" /> : <ImagePlus className="size-7" />}
          <span>
            <span className="font-medium text-foreground">Add a photo</span> or drop one here
          </span>
          <span className="text-xs">The roadside, the driver&apos;s dashboard, the view</span>
        </span>
      )}
      {busy && shown && (
        <span className="absolute inset-0 grid place-items-center bg-black/30">
          <Loader2 className="size-7 animate-spin text-white" />
        </span>
      )}
    </label>
  );
}
