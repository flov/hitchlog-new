"use client";

import { Heart } from "lucide-react";
import { Suspense, createContext, use, useOptimistic, useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";

import { useAuth, useCurrentUser } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { clientApi } from "@/lib/api/client";
import { likeRide } from "@/lib/api/endpoints/rides";
import { ApiError } from "@/lib/api/http";
import type { RideLikes } from "@/lib/types";
import { cn } from "@/lib/utils";

const RideLikesContext = createContext<Promise<RideLikes | null> | null>(null);

/** Gives like buttons the visitor's own like state, which the cached page doesn't have. */
export function RideLikesProvider({ likes, children }: { likes: Promise<RideLikes | null>; children: ReactNode }) {
  return <RideLikesContext value={likes}>{children}</RideLikesContext>;
}

type Props = { rideId: number; likes: number; alreadyLiked?: boolean };

/** Likes are one-way in the API (there is no unlike). */
export function LikeButton(props: Props) {
  return (
    <Suspense fallback={<LikeButtonView likes={props.likes} liked={!!props.alreadyLiked} disabled />}>
      <LiveLikeButton {...props} />
    </Suspense>
  );
}

function LiveLikeButton({ rideId, likes, alreadyLiked = false }: Props) {
  const likesPromise = use(RideLikesContext);
  const live = likesPromise ? use(likesPromise)?.[rideId] : undefined;
  const user = useCurrentUser();
  const { openLogin } = useAuth();
  const [state, setState] = useState(live ?? { likes, liked: alreadyLiked });
  const [optimistic, addOptimistic] = useOptimistic(state, (current) => ({ likes: current.likes + 1, liked: true }));
  const [, startTransition] = useTransition();

  function like() {
    if (!user) {
      openLogin("Log in to like this ride.");
      return;
    }
    if (optimistic.liked) return;
    startTransition(async () => {
      addOptimistic(null);
      try {
        const ride = await likeRide(clientApi(), rideId);
        setState({ likes: ride.likes, liked: true });
      } catch (error) {
        if (error instanceof ApiError && /already liked/i.test(error.message)) {
          setState((s) => ({ ...s, liked: true }));
        } else {
          toast.error(error instanceof ApiError ? error.message : "Could not like this ride.");
        }
      }
    });
  }

  return <LikeButtonView likes={optimistic.likes} liked={optimistic.liked} onClick={like} />;
}

function LikeButtonView({
  likes,
  liked,
  onClick,
  disabled,
}: {
  likes: number;
  liked: boolean;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={liked}
      aria-label={liked ? "You liked this ride" : "Like this ride"}
      className={cn("gap-1.5 text-muted-foreground disabled:opacity-100", liked && "text-terracotta")}
    >
      <Heart className={cn("size-4", liked && "fill-current")} />
      <span className="tabular-nums">{likes}</span>
    </Button>
  );
}
