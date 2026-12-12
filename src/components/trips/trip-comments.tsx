"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { Suspense, useState, useTransition } from "react";
import { toast } from "sonner";

import { tripChanged } from "@/app/actions";
import { useAuth, useCurrentUser } from "@/components/auth/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { clientApi } from "@/lib/api/client";
import { commentOnTrip } from "@/lib/api/endpoints/trips";
import { ApiError } from "@/lib/api/http";
import { formatDate, photoUrl } from "@/lib/format";
import type { Comment } from "@/lib/types";

/** Comments under a trip, plus the form to add one (log in required). */
export function TripComments({ tripId, comments }: { tripId: number; comments: Comment[] }) {
  // New comments show right away; the server render replaces them after tripChanged().
  const [added, setAdded] = useState<Comment[]>([]);
  const all = [...comments, ...added.filter((a) => !comments.some((c) => c.created_at === a.created_at))];

  return (
    <section aria-labelledby="comments-heading" className="mx-auto max-w-3xl">
      <h2 id="comments-heading" className="flex items-center gap-2 text-2xl font-semibold">
        <MessageCircle className="size-5" aria-hidden /> Comments
        <span className="font-sans text-base font-normal text-muted-foreground">({all.length})</span>
      </h2>
      {all.length > 0 ? (
        <ol className="mt-6 space-y-5">
          {all.map((comment) => (
            <li key={`${comment.created_at}-${comment.author.username}`} className="flex gap-3">
              <Avatar className="size-9">
                <AvatarImage src={photoUrl(comment.author.avatar_url) ?? undefined} alt="" />
                <AvatarFallback>{comment.author.username.slice(0, 1).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border bg-card px-4 py-3">
                <p className="text-sm">
                  <Link href={`/hitchhikers/${comment.author.username}`} className="font-semibold hover:underline">
                    {comment.author.username}
                  </Link>
                  <span className="text-muted-foreground"> · {formatDate(comment.created_at)}</span>
                </p>
                <p className="mt-1 leading-relaxed whitespace-pre-line">{comment.body}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-muted-foreground">No comments yet. Been on this road too? Say hi.</p>
      )}
      <div className="mt-6">
        <Suspense fallback={null}>
          <CommentForm tripId={tripId} onAdded={(comment) => setAdded((list) => [...list, comment])} />
        </Suspense>
      </div>
    </section>
  );
}

function CommentForm({ tripId, onAdded }: { tripId: number; onAdded: (comment: Comment) => void }) {
  const user = useCurrentUser();
  const { openLogin } = useAuth();
  const [body, setBody] = useState("");
  const [pending, startTransition] = useTransition();

  if (!user) {
    return (
      <Button variant="outline" onClick={() => openLogin("Log in to leave a comment.")}>
        Log in to comment
      </Button>
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const text = body.trim();
    if (!text) return;
    startTransition(async () => {
      try {
        const comment = await commentOnTrip(clientApi(), tripId, text);
        setBody("");
        onAdded(comment);
        await tripChanged(tripId);
      } catch (error) {
        toast.error(error instanceof ApiError ? error.message : "Could not post your comment.");
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label htmlFor="comment" className="sr-only">
        Your comment
      </label>
      <Textarea
        id="comment"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder={`Write a comment as ${user.username}…`}
        rows={3}
        maxLength={5000}
      />
      <Button type="submit" disabled={pending || !body.trim()}>
        {pending ? "Posting…" : "Post comment"}
      </Button>
    </form>
  );
}
