"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useTransition } from "react";
import { toast } from "sonner";

import { avatarChanged } from "@/app/actions";
import { UserAvatar } from "@/components/common/user-avatar";
import { downscaleImage } from "@/components/trips/photo-drop";
import { Button } from "@/components/ui/button";
import { clientApi } from "@/lib/api/client";
import { updateAvatar } from "@/lib/api/endpoints/users";
import { ApiError } from "@/lib/api/http";
import type { CurrentUser } from "@/lib/types";

/** Upload or remove your profile picture. Without one, the Google picture or Gravatar is shown. */
export function AvatarPicker({ user }: { user: CurrentUser }) {
  const router = useRouter();
  const inputId = useId();
  const [pending, startTransition] = useTransition();

  function send(form: FormData, done: string) {
    startTransition(async () => {
      try {
        await updateAvatar(clientApi(), user.username, form);
      } catch (error) {
        toast.error(error instanceof ApiError ? error.messages.join(" ") : "Could not save your picture.");
        return;
      }
      await avatarChanged(user.username);
      toast.success(done);
      router.refresh();
    });
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("That is not an image. Use a JPEG, PNG or GIF.");
      return;
    }
    let image: File;
    try {
      image = await downscaleImage(file);
    } catch {
      toast.error("Could not read this image. Try a JPEG or PNG.");
      return;
    }
    const form = new FormData();
    form.append("user[avatar]", image);
    send(form, "Profile picture saved.");
  }

  function remove() {
    const form = new FormData();
    form.append("user[remove_avatar]", "1");
    send(form, "Profile picture removed.");
  }

  return (
    <div className="rounded-2xl border bg-card p-5 sm:p-6">
      <h2 className="font-heading text-xl">Profile picture</h2>
      <div className="mt-4 flex items-center gap-5">
        <UserAvatar src={user.avatar_url} username={user.username} className="size-20" />
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" disabled={pending}>
              <label htmlFor={inputId} className="cursor-pointer">
                {pending ? <Loader2 className="animate-spin" /> : <ImagePlus />} Upload a picture
                <input
                  id={inputId}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={pending}
                  onChange={(event) => {
                    upload(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
            </Button>
            {user.has_uploaded_avatar && (
              <Button type="button" variant="ghost" onClick={remove} disabled={pending}>
                <Trash2 /> Remove
              </Button>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Without an uploaded picture, we show your Google picture if you sign in with Google, otherwise your{" "}
            <a href="https://gravatar.com" target="_blank" rel="noreferrer" className="underline">
              Gravatar
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
