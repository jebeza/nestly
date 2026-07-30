import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MemberAvatar } from "@/components/house/MemberAvatar";
import { todayISO } from "@/lib/house/recurrence";
import { cn } from "@/lib/utils";
import type { NewTaskInput } from "@/lib/house/remote";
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
  const [assigneeIds, setAssigneeIds] = useState<string[]>([]);
  const [rotationEvery, setRotationEvery] = useState("1");
  const [dueDate, setDueDate] = useState(todayISO());

  useEffect(() => {
    if (!open) return;
    setText(task?.text ?? "");
    setZoneId(task?.zoneId ?? defaultZoneId ?? zones[0]?.id ?? "");
    setFrequency(task?.frequency ?? "once");
    setIntervalDays(String(task?.intervalDays ?? 3));
    setPoints(String(task?.points ?? 10));
    setAssigneeIds(task?.assigneeIds ?? []);
    setRotationEvery(String(task?.rotationEvery ?? 1));
    setDueDate(task?.dueDate ?? todayISO());
  }, [open, task, defaultZoneId, zones]);

  function toggleAssignee(memberId: string) {
    setAssigneeIds((prev) => (prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]));
  }

  function handleFrequencyChange(value: TaskFrequency) {
    setFrequency(value);
    // Rotation between several people only means anything once a task
    // repeats — a "once" task can only ever have a single assignee.
    if (value === "once" && assigneeIds.length > 1) setAssigneeIds((prev) => prev.slice(0, 1));
  }

  const isRecurring = frequency !== "once";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !zoneId) return;
    onSubmit({
      text: text.trim(),
      zoneId,
      frequency,
      intervalDays: frequency === "custom" ? Math.max(1, Number(intervalDays) || 1) : undefined,
      points: Math.max(0, Number(points) || 0),
      assigneeIds,
      rotationEvery: assigneeIds.length > 1 ? Math.max(1, Number(rotationEvery) || 1) : undefined,
      dueDate,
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
            <Select value={frequency} onValueChange={(v) => handleFrequencyChange(v as TaskFrequency)}>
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

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="task-due-date">{isRecurring ? "Empieza el" : "Fecha"}</Label>
            <Input id="task-due-date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-44" />
          </div>

          {isRecurring ? (
            <>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="task-points">Puntos</Label>
                <Input id="task-points" type="number" min={0} value={points} onChange={(e) => setPoints(e.target.value)} className="w-28" />
              </div>

              <div className="flex flex-col gap-2 rounded-2xl border border-border bg-secondary/40 p-3">
                <div className="flex flex-col gap-1.5">
                  <Label>Asignar a</Label>
                  <div className="flex flex-wrap gap-2">
                    {members.map((member) => {
                      const turn = assigneeIds.indexOf(member.id);
                      const selected = turn !== -1;
                      return (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => toggleAssignee(member.id)}
                          className={cn(
                            "relative flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border-2 text-sm font-medium transition-colors bg-background",
                            selected ? "border-primary text-foreground" : "border-border text-muted-foreground",
                          )}
                        >
                          <MemberAvatar member={member} index={members.indexOf(member)} size="xs" />
                          {member.name}
                          {selected && (
                            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold flex items-center justify-center">
                              {assigneeIds.length > 1 ? turn + 1 : <Check className="w-2.5 h-2.5" />}
                            </span>
                          )}
                        </button>
                      );
                    })}
                    {members.length === 0 && <p className="text-sm text-muted-foreground">Todavía no hay miembros en la casa.</p>}
                  </div>
                </div>

                {assigneeIds.length > 1 && (
                  <div className="flex items-center justify-between gap-2 pt-2 mt-1 border-t border-border">
                    <Label htmlFor="task-rotation-every" className="text-xs font-normal text-muted-foreground">
                      Cambiar de turno cada
                    </Label>
                    <div className="flex items-center gap-1.5">
                      <Input
                        id="task-rotation-every"
                        type="number"
                        min={1}
                        value={rotationEvery}
                        onChange={(e) => setRotationEvery(e.target.value)}
                        className="w-14 h-8 text-center"
                      />
                      <span className="text-xs text-muted-foreground">{Number(rotationEvery) === 1 ? "vez" : "veces"}</span>
                    </div>
                  </div>
                )}

                {assigneeIds.length > 1 && (
                  <p className="text-xs text-muted-foreground">
                    Hoy le toca a{" "}
                    <span className="font-medium text-foreground">{members.find((m) => m.id === assigneeIds[0])?.name ?? ""}</span>.
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="task-points">Puntos</Label>
                <Input id="task-points" type="number" min={0} value={points} onChange={(e) => setPoints(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Asignar a</Label>
                <Select value={assigneeIds[0] ?? "unassigned"} onValueChange={(v) => setAssigneeIds(v === "unassigned" ? [] : [v])}>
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
          )}

          <Button type="submit" size="lg" className="rounded-xl mt-2" disabled={!text.trim() || !zoneId}>
            {task ? "Guardar cambios" : "Añadir tarea"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
