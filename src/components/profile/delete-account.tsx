"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { accountDeleted } from "@/app/actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clientApi } from "@/lib/api/client";
import { deleteUser } from "@/lib/api/endpoints/users";
import { ApiError } from "@/lib/api/http";

/** Deletes the logged-in user's account after they type their username. */
export function DeleteAccount({ username }: { username: string }) {
  const [confirmation, setConfirmation] = useState("");
  const [pending, startTransition] = useTransition();
  const confirmed = confirmation.trim() === username;

  function remove() {
    startTransition(async () => {
      try {
        await deleteUser(clientApi(), username);
      } catch (error) {
        toast.error(error instanceof ApiError ? error.message : "Could not delete your account.");
        return;
      }
      toast.success("Your account is deleted.");
      // Redirects home; keep it outside the try so the redirect is not reported as a failure.
      await accountDeleted(username);
    });
  }

  return (
    <div className="rounded-2xl border border-destructive/40 bg-card p-5 sm:p-6">
      <h2 className="text-xl font-semibold">Delete account</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Deletes your profile with all your trips, rides, stories, photos, comments and likes. This cannot be undone.
      </p>
      <AlertDialog onOpenChange={(open) => !open && setConfirmation("")}>
        <AlertDialogTrigger asChild>
          <Button variant="outline" className="mt-4 text-destructive hover:text-destructive">
            <Trash2 /> Delete my account
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your account?</AlertDialogTitle>
            <AlertDialogDescription>
              Your profile, trips, rides, stories, photos, comments and likes are deleted for good. This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2">
            <Label htmlFor="delete-account-confirmation">
              Type <span className="font-semibold">{username}</span> to confirm
            </Label>
            <Input
              id="delete-account-confirmation"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              disabled={pending}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Keep my account</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                remove();
              }}
              disabled={!confirmed || pending}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {pending ? "Deleting…" : "Delete account"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
