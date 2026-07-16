import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ZONE_COLORS, ZONE_ICON_KEYS, zoneIcon } from "@/lib/house/catalog";
import type { Zone } from "@/lib/house/types";

export function ZoneFormSheet({
  open,
  onOpenChange,
  zone,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  zone?: Zone;
  onSubmit: (input: Pick<Zone, "name" | "icon" | "color">) => void;
}) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState(ZONE_ICON_KEYS[0]);
  const [color, setColor] = useState(ZONE_COLORS[0]);

  useEffect(() => {
    if (!open) return;
    setName(zone?.name ?? "");
    setIcon(zone?.icon ?? ZONE_ICON_KEYS[0]);
    setColor(zone?.color ?? ZONE_COLORS[0]);
  }, [open, zone]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), icon, color });
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl">
        <SheetHeader>
          <SheetTitle>{zone ? "Editar zona" : "Nueva zona"}</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="px-4 pb-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="zone-name">Nombre</Label>
            <Input id="zone-name" placeholder="Ej. Terraza" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Icono</Label>
            <div className="flex items-center gap-2 flex-wrap">
              {ZONE_ICON_KEYS.map((key) => {
                const Icon = zoneIcon(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setIcon(key)}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-colors ${
                      icon === key ? "border-primary bg-primary/10" : "border-transparent bg-secondary"
                    }`}
                  >
                    <Icon className="w-4 h-4 text-foreground" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Color</Label>
            <div className="flex items-center gap-2 flex-wrap">
              {ZONE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: c }}
                >
                  {color === c && <Check className="w-4 h-4 text-white" />}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" size="lg" className="rounded-xl mt-2" disabled={!name.trim()}>
            {zone ? "Guardar cambios" : "Añadir zona"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
