import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { photoUrl } from "@/lib/format";
import { cn } from "@/lib/utils";

/** `src` is the API's `avatar_url`: the uploaded picture, the Google one or Gravatar. */
export function UserAvatar({
  src,
  username,
  className,
}: {
  src: string | null | undefined;
  username: string;
  className?: string;
}) {
  return (
    <Avatar className={cn("border-2 border-background", className)}>
      <AvatarImage src={photoUrl(src) ?? undefined} alt="" />
      <AvatarFallback className="font-heading">{username.slice(0, 1).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}
