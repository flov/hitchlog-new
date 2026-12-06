import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { gravatarUrl } from "@/lib/format";
import { cn } from "@/lib/utils";

export function UserAvatar({
  md5,
  username,
  size = 96,
  className,
}: {
  md5: string | null | undefined;
  username: string;
  size?: number;
  className?: string;
}) {
  return (
    <Avatar className={cn("border-2 border-background", className)}>
      <AvatarImage src={gravatarUrl(md5, size)} alt="" />
      <AvatarFallback className="font-heading">{username.slice(0, 1).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}
