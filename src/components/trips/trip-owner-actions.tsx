"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";

import { tripDeleted } from "@/app/actions";
import { useCurrentUser } from "@/components/auth/auth-provider";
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
import { clientApi } from "@/lib/api/client";
import { deleteTrip } from "@/lib/api/endpoints/trips";
import { ApiError } from "@/lib/api/http";

type Props = { tripId: number; slug: string; ownerId: number; ownerUsername: string; editLabel?: string };

/** Edit and delete buttons, shown only to the trip's owner. Render inside <Suspense>. */
export function TripOwnerActions({ tripId, slug, ownerId, ownerUsername, editLabel = "Edit trip" }: Props) {
  const user = useCurrentUser();
  if (user?.id !== ownerId) return null;
  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild size="sm">
        <Link href={`/trips/${slug}/edit`}>
          <Pencil /> {editLabel}
        </Link>
      </Button>
      <DeleteTripButton tripId={tripId} ownerUsername={ownerUsername} />
    </div>
  );
}

export function DeleteTripButton({ tripId, ownerUsername }: { tripId: number; ownerUsername: string }) {
  const [pending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      try {
        await deleteTrip(clientApi(), tripId);
        toast.success("Trip deleted.");
        await tripDeleted(tripId, ownerUsername);
      } catch (error) {
        toast.error(error instanceof ApiError ? error.message : "Could not delete the trip.");
      }
    });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
          <Trash2 /> Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this trip?</AlertDialogTitle>
          <AlertDialogDescription>
            The trip, its rides, stories, photos and comments are deleted for good. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Keep it</AlertDialogCancel>
          <AlertDialogAction
            onClick={(event) => {
              event.preventDefault();
              remove();
            }}
            disabled={pending}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            {pending ? "Deleting…" : "Delete trip"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
