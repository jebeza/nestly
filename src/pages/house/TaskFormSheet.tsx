import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { NewTaskInput } from "@/lib/house/storage";
import type { Member, Task, TaskFrequency, Zone } from "@/lib/house/types";

const FREQUENCY_OPTIONS: { value: TaskFrequency; label: string }[] = [
  { value: "once", label: "Puntual (una vez)" },
  { value: "daily", label: "Diaria" },
  { value: "weekly", label: "Semanal" },
  { value: "monthly", label: "Mensual" },
  { value: "custom", label: "Cada N días" },
];

export function TaskFormSheet({
  open,
  onOpenChange,
  zones,
  members,
  task,
  defaultZoneId,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  zones: Zone[];
  members: Member[];
  task?: Task;
  defaultZoneId?: string;
  onSubmit: (input: NewTaskInput) => void;
}) {
  const [text, setText] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [frequency, setFrequency] = useState<TaskFrequency>("once");
  const [intervalDays, setIntervalDays] = useState("3");
  const [points, setPoints] = useState("10");
  const [assigneeId, setAssigneeId] = useState<string>("");

  useEffect(() => {
    if (!open) return;
    setText(task?.text ?? "");
    setZoneId(task?.zoneId ?? defaultZoneId ?? zones[0]?.id ?? "");
    setFrequency(task?.frequency ?? "once");
    setIntervalDays(String(task?.intervalDays ?? 3));
    setPoints(String(task?.points ?? 10));
    setAssigneeId(task?.assigneeId ?? "");
  }, [open, task, defaultZoneId, zones]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !zoneId) return;
    onSubmit({
      text: text.trim(),
      zoneId,
      frequency,
      intervalDays: frequency === "custom" ? Math.max(1, Number(intervalDays) || 1) : undefined,
      points: Math.max(0, Number(points) || 0),
      assigneeId: assigneeId || undefined,
    });
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[88vh] overflow-y-auto rounded-t-2xl">
        <SheetHeader>
          <SheetTitle>{task ? "Editar tarea" : "Nueva tarea"}</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="px-4 pb-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="task-text">Tarea</Label>
            <Input id="task-text" placeholder="Ej. Fregar los platos" value={text} onChange={(e) => setText(e.target.value)} autoFocus />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Zona</Label>
            <Select value={zoneId} onValueChange={setZoneId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Elige una zona" />
              </SelectTrigger>
              <SelectContent>
                {zones.map((zone) => (
                  <SelectItem key={zone.id} value={zone.id}>
                    {zone.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Frecuencia</Label>
            <Select value={frequency} onValueChange={(v) => setFrequency(v as TaskFrequency)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FREQUENCY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {frequency === "custom" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="task-interval">Repetir cada (días)</Label>
              <Input
                id="task-interval"
                type="number"
                min={1}
                value={intervalDays}
                onChange={(e) => setIntervalDays(e.target.value)}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="task-points">Puntos</Label>
              <Input id="task-points" type="number" min={0} value={points} onChange={(e) => setPoints(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Asignar a</Label>
              <Select value={assigneeId || "unassigned"} onValueChange={(v) => setAssigneeId(v === "unassigned" ? "" : v)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Sin asignar</SelectItem>
                  {members.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button type="submit" size="lg" className="rounded-xl mt-2" disabled={!text.trim() || !zoneId}>
            {task ? "Guardar cambios" : "Añadir tarea"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
