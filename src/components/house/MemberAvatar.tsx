import { colorForIndex, MEMBER_COLORS } from "@/lib/house/catalog";
import { cn } from "@/lib/utils";
import type { Member } from "@/lib/house/types";

export function MemberAvatar({
  member,
  index,
  size = "sm",
  className,
}: {
  member: Member;
  index: number;
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const sizeClasses = { xs: "w-6 h-6 text-[10px]", sm: "w-8 h-8 text-xs", md: "w-14 h-14 text-lg" }[size];

  return (
    <div
      className={cn("rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0", sizeClasses, className)}
      style={{ backgroundColor: colorForIndex(index, MEMBER_COLORS) }}
      title={member.name}
    >
      {member.name.slice(0, 2).toUpperCase()}
    </div>
  );
}
