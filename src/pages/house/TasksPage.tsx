import { useMemo, useState } from "react";
import { Check, Plus } from "lucide-react";
import { toast } from "sonner";
import { isToday } from "date-fns";
import { useTasks, useZones, useMembers, useCompletions } from "@/lib/house/useHouse";
import { currentAssigneeId, isTaskPending } from "@/lib/house/recurrence";
import { undoCompletion } from "@/lib/house/remote";
import { ProgressRing } from "@/components/house/ProgressRing";
import { ZoneChip } from "@/components/house/ZoneChip";
import { MemberAvatar } from "@/components/house/MemberAvatar";
import { TaskCard } from "@/components/house/TaskCard";
import { TaskFormSheet } from "./TaskFormSheet";
import { useHouseContext } from "./context";
import type { Task } from "@/lib/house/types";
import type { NewTaskInput } from "@/lib/house/remote";

export function TasksPage() {
  const { code, activeMember } = useHouseContext();
  const { zones } = useZones(code);
  const { members } = useMembers(code);
  const { tasks, add, update, remove, toggle } = useTasks(code);
  const completions = useCompletions(code);

  const [zoneFilter, setZoneFilter] = useState<string | null>(null);
  const [memberFilter, setMemberFilter] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);

  const zoneById = useMemo(() => new Map(zones.map((z) => [z.id, z])), [zones]);
  const memberById = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  const memberIndex = useMemo(() => new Map(members.map((m, i) => [m.id, i])), [members]);
  const taskById = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);

  const filtered = useMemo(
    () =>
      tasks.filter((t) => (zoneFilter ? t.zoneId === zoneFilter : true) && (memberFilter ? t.assigneeIds.includes(memberFilter) : true)),
    [tasks, zoneFilter, memberFilter],
  );

  const dueToday = filtered.filter(isTaskPending).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const upcoming = filtered.filter((t) => !isTaskPending(t) && t.frequency !== "once").sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const completedToday = useMemo(
    () =>
      completions
        .filter((c) => isToday(c.completedAt))
        .filter((c) => (zoneFilter ? c.zoneId === zoneFilter : true) && (memberFilter ? c.memberId === memberFilter : true))
        .sort((a, b) => b.completedAt - a.completedAt),
    [completions, zoneFilter, memberFilter],
  );

  const doneToday = filtered.length - dueToday.length - upcoming.length;
  const totalToday = doneToday + dueToday.length;
  const progress = totalToday ? Math.round((doneToday / totalToday) * 100) : 0;

  function openAdd() {
    setEditingTask(undefined);
    setFormOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setFormOpen(true);
  }

  async function handleSubmit(input: NewTaskInput) {
    try {
      if (editingTask) await update(editingTask.id, input);
      else await add(input);
    } catch (err) {
      console.error(err);
      toast.error("No se pudo guardar la tarea. Inténtalo de nuevo.");
    }
  }

  async function handleToggle(taskId: string) {
    try {
      await toggle(taskId);
    } catch (err) {
      console.error(err);
      toast.error("No se pudo actualizar la tarea. Inténtalo de nuevo.");
    }
  }

  async function handleDelete(taskId: string) {
    try {
      await remove(taskId);
    } catch (err) {
      console.error(err);
      toast.error("No se pudo eliminar la tarea. Inténtalo de nuevo.");
    }
  }

  async function handleUndo(completionId: string) {
    try {
      await undoCompletion(code, completionId);
    } catch (err) {
      console.error(err);
      toast.error("No se pudo deshacer. Inténtalo de nuevo.");
    }
  }

  function renderTask(task: Task) {
    const assigneeId = currentAssigneeId(task);
    const assignee = assigneeId ? members.find((m) => m.id === assigneeId) : undefined;
    // Unassigned tasks are up for grabs; assigned ones can only be completed
    // by whoever it's currently their turn — not by anyone else who happens
    // to be using the shared device under a different profile.
    const canComplete = !assigneeId || assigneeId === activeMember.id;
    return (
      <TaskCard
        key={task.id}
        task={task}
        zone={zoneById.get(task.zoneId)}
        assignee={assignee}
        assigneeIndex={assignee ? memberIndex.get(assignee.id) ?? 0 : 0}
        canComplete={canComplete}
        onToggle={() => handleToggle(task.id)}
        onEdit={() => openEdit(task)}
        onDelete={() => handleDelete(task.id)}
      />
    );
  }

  return (
    <div className="space-y-5 relative">
      {totalToday > 0 && (
        <div className="flex items-center gap-4 bg-card border border-border rounded-2xl p-4">
          <ProgressRing percent={progress} />
          <div>
            <p className="text-sm font-medium text-foreground">
              {doneToday} de {totalToday} tareas hoy
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{dueToday.length} por hacer</p>
          </div>
        </div>
      )}

      <div>
        <p className="font-semibold text-foreground mb-0.5">Tareas de casa</p>
        <p className="text-xs text-muted-foreground mb-3">{tasks.length} tareas</p>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 mb-2">
          <button
            onClick={() => setZoneFilter(null)}
            className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap flex-shrink-0 transition-colors ${
              zoneFilter === null ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
            }`}
          >
            Todas las zonas
          </button>
          {zones.map((zone) => (
            <ZoneChip key={zone.id} zone={zone} active={zoneFilter === zone.id} onClick={() => setZoneFilter(zone.id === zoneFilter ? null : zone.id)} />
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4">
          <button
            onClick={() => setMemberFilter(null)}
            className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-[10px] font-semibold flex-shrink-0 transition-colors ${
              memberFilter === null ? "border-primary text-primary" : "border-border text-muted-foreground"
            }`}
          >
            Tod
          </button>
          {members.map((member, i) => (
            <button key={member.id} onClick={() => setMemberFilter(member.id === memberFilter ? null : member.id)}>
              <MemberAvatar
                member={member}
                index={i}
                size="sm"
                className={memberFilter === member.id ? "ring-2 ring-offset-2 ring-offset-background ring-primary" : undefined}
              />
            </button>
          ))}
        </div>
      </div>

      {(dueToday.length > 0 || upcoming.length > 0) && (
        <div className="lg:grid lg:grid-cols-2 lg:gap-6 lg:items-start space-y-5 lg:space-y-0">
          {dueToday.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">Para hoy</p>
              <div className="space-y-2">{dueToday.map(renderTask)}</div>
            </div>
          )}

          {upcoming.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">Próximas</p>
              <div className="space-y-2">{upcoming.map(renderTask)}</div>
            </div>
          )}
        </div>
      )}

      {tasks.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">Completadas hoy</p>
          {completedToday.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center bg-card border border-border rounded-2xl">
              Todavía no has completado nada hoy.
            </p>
          ) : (
          <div className="space-y-2">
            {completedToday.map((c) => {
              const task = taskById.get(c.taskId);
              const zone = zoneById.get(c.zoneId);
              const member = c.memberId ? memberById.get(c.memberId) : undefined;
              const memberIdx = member ? memberIndex.get(member.id) ?? 0 : 0;
              return (
                <div key={c.id} className="flex items-center gap-3 p-3.5 rounded-2xl bg-card border border-border opacity-70">
                  <button
                    onClick={() => handleUndo(c.id)}
                    title="Deshacer"
                    className="w-5 h-5 rounded-full bg-primary border-2 border-primary flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                    aria-label="Deshacer"
                  >
                    <Check className="w-3 h-3 text-white" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate line-through text-muted-foreground">{task?.text ?? "Tarea eliminada"}</p>
                    <p className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground truncate">
                      {zone && (
                        <>
                          <span className="inline-block w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: zone.color }} />
                          <span className="truncate">{zone.name}</span>
                        </>
                      )}
                      {member && <span className="truncate">{zone ? `· ${member.name}` : member.name}</span>}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">+{c.points} pts</span>
                  {member && <MemberAvatar member={member} index={memberIdx} size="xs" />}
                </div>
              );
            })}
          </div>
          )}
        </div>
      )}

      {tasks.length === 0 && <p className="text-sm text-muted-foreground py-10 text-center">Todavía no hay tareas. Añade la primera.</p>}

      <button
        onClick={openAdd}
        className="fixed bottom-24 right-4 md:bottom-8 md:right-8 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center z-40"
        aria-label="Añadir tarea"
      >
        <Plus className="w-6 h-6" />
      </button>

      <TaskFormSheet
        open={formOpen}
        onOpenChange={setFormOpen}
        zones={zones}
        members={members}
        task={editingTask}
        defaultZoneId={zoneFilter ?? undefined}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
