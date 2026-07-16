import { zoneIcon } from "@/lib/house/catalog";
import { cn } from "@/lib/utils";
import type { Zone } from "@/lib/house/types";

export function ZoneChip({ zone, active, onClick }: { zone: Zone; active?: boolean; onClick?: () => void }) {
  const Icon = zoneIcon(zone.icon);
  const Comp = onClick ? "button" : "span";

  return (
    <Comp
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors flex-shrink-0",
        active ? "text-white" : "bg-secondary text-secondary-foreground",
      )}
      style={active ? { backgroundColor: zone.color } : undefined}
    >
      <Icon className="w-3.5 h-3.5" style={!active ? { color: zone.color } : undefined} />
      {zone.name}
    </Comp>
  );
}
