import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Reward } from "@/lib/house/types";

export function RewardFormSheet({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: Pick<Reward, "icon" | "title" | "cost">) => void;
}) {
  const [icon, setIcon] = useState("🎁");
  const [title, setTitle] = useState("");
  const [cost, setCost] = useState("50");

  useEffect(() => {
    if (!open) return;
    setIcon("🎁");
    setTitle("");
    setCost("50");
  }, [open]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({ icon: icon.trim() || "🎁", title: title.trim(), cost: Math.max(1, Number(cost) || 1) });
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl">
        <SheetHeader>
          <SheetTitle>Nueva recompensa</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="px-4 pb-6 flex flex-col gap-4">
          <div className="grid grid-cols-[4.5rem_1fr] gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="reward-icon">Icono</Label>
              <Input id="reward-icon" value={icon} onChange={(e) => setIcon(e.target.value)} maxLength={4} className="text-center text-lg" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="reward-title">Recompensa</Label>
              <Input
                id="reward-title"
                placeholder="Ej. Elegir la película"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reward-cost">Coste en puntos</Label>
            <Input id="reward-cost" type="number" min={1} value={cost} onChange={(e) => setCost(e.target.value)} />
          </div>

          <Button type="submit" size="lg" className="rounded-xl mt-2" disabled={!title.trim()}>
            Añadir recompensa
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
