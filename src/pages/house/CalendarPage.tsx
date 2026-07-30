import { useMemo, useState } from "react";
import { addMonths, format, isSameMonth, isToday, subMonths } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useTasks, useZones, useMembers, useCompletions } from "@/lib/house/useHouse";
import { buildMonthGrid, dayKey, projectOccurrences } from "@/lib/house/calendar";
import { MemberAvatar } from "@/components/house/MemberAvatar";
import { useHouseContext } from "./context";
import type { Task, TaskCompletion } from "@/lib/house/types";

const WEEKDAY_LABELS = ["L", "M", "X", "J", "V", "S", "D"];

export function CalendarPage() {
  const { code, activeMember } = useHouseContext();
  const { zones } = useZones(code);
  const { members } = useMembers(code);
  const { tasks, toggle } = useTasks(code);
  const completions = useCompletions(code);

  async function handleToggle(taskId: string) {
    try {
      await toggle(taskId);
    } catch (err) {
      console.error(err);
      toast.error("No se pudo actualizar la tarea. Inténtalo de nuevo.");
    }
  }

  const [monthAnchor, setMonthAnchor] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => new Date());

  const zoneById = useMemo(() => new Map(zones.map((z) => [z.id, z])), [zones]);
  const taskById = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);
  const memberById = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);

  const grid = useMemo(() => buildMonthGrid(monthAnchor), [monthAnchor]);
  const gridStart = grid[0].date;
  const gridEnd = grid[grid.length - 1].date;
  const today = useMemo(() => new Date(), []);

  const upcomingByDay = useMemo(() => {
    const map = new Map<string, { task: Task; assigneeId?: string }[]>();
    for (const task of tasks) {
      for (const occ of projectOccurrences(task, today, gridEnd)) {
        const key = dayKey(occ.date);
        const arr = map.get(key) ?? [];
        arr.push({ task, assigneeId: occ.assigneeId });
        map.set(key, arr);
      }
    }
    return map;
  }, [tasks, gridEnd, today]);

  const completionsByDay = useMemo(() => {
    const map = new Map<string, TaskCompletion[]>();
    for (const c of completions) {
      if (c.completedAt < gridStart.getTime()) continue;
      const key = format(c.completedAt, "yyyy-MM-dd");
      const arr = map.get(key) ?? [];
      arr.push(c);
      map.set(key, arr);
    }
    return map;
  }, [completions, gridStart]);

  const selectedKey = dayKey(selectedDay);
  const selectedIsToday = isToday(selectedDay);
  const selectedIsPast = !selectedIsToday && selectedDay < today;
  const selectedUpcoming = upcomingByDay.get(selectedKey) ?? [];
  const selectedCompletions = completionsByDay.get(selectedKey) ?? [];

  function dotsForDay(key: string, isPast: boolean, isCurrentToday: boolean) {
    if (isPast && !isCurrentToday) {
      return (completionsByDay.get(key) ?? []).map((c) => zoneById.get(c.zoneId)?.color).filter(Boolean) as string[];
    }
    return (upcomingByDay.get(key) ?? []).map((entry) => zoneById.get(entry.task.zoneId)?.color).filter(Boolean) as string[];
  }

  return (
    <div className="space-y-5 lg:grid lg:grid-cols-[1fr_320px] lg:gap-6 lg:space-y-0 lg:items-start">
      <div>
        <div className="flex items-center justify-between mb-4">
          <p className="font-semibold text-foreground capitalize">{format(monthAnchor, "MMMM yyyy", { locale: es })}</p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                setMonthAnchor(new Date());
                setSelectedDay(new Date());
              }}
              className="text-xs font-medium text-primary px-2 py-1 rounded-lg hover:bg-secondary transition-colors"
            >
              Hoy
            </button>
            <button
              onClick={() => setMonthAnchor((m) => subMonths(m, 1))}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-secondary transition-colors"
              aria-label="Mes anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMonthAnchor((m) => addMonths(m, 1))}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-secondary transition-colors"
              aria-label="Mes siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEKDAY_LABELS.map((label) => (
            <div key={label} className="text-center text-[11px] font-medium text-muted-foreground py-1">
              {label}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {grid.map(({ date, inCurrentMonth }) => {
            const key = dayKey(date);
            const isCurrentToday = isToday(date);
            const isSelected = key === selectedKey;
            const isPast = date < today && !isCurrentToday;
            const dots = dotsForDay(key, isPast, isCurrentToday).slice(0, 3);

            return (
              <button
                key={key}
                onClick={() => setSelectedDay(date)}
                className={`aspect-square rounded-xl flex flex-col items-center justify-center gap-1 text-xs transition-colors ${
                  isSelected ? "bg-primary text-primary-foreground" : "hover:bg-secondary"
                } ${!inCurrentMonth ? "opacity-30" : ""}`}
              >
                <span className={`${isCurrentToday && !isSelected ? "font-semibold text-primary" : ""}`}>{format(date, "d")}</span>
                {dots.length > 0 && (
                  <span className="flex items-center gap-0.5">
                    {dots.map((color, i) => (
                      <span
                        key={i}
                        className="w-1 h-1 rounded-full"
                        style={{ backgroundColor: isSelected ? "currentColor" : color }}
                      />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:sticky lg:top-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
          {isSameMonth(selectedDay, today) && isToday(selectedDay)
            ? "Hoy"
            : format(selectedDay, "EEEE d 'de' MMMM", { locale: es })}
        </p>

        {selectedIsToday && (
          <div className="space-y-2">
            {selectedUpcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">Nada pendiente hoy.</p>
            ) : (
              selectedUpcoming.map(({ task, assigneeId }) => {
                const zone = zoneById.get(task.zoneId);
                const assignee = assigneeId ? memberById.get(assigneeId) : undefined;
                const assigneeIndex = assignee ? members.findIndex((m) => m.id === assignee.id) : 0;
                const canComplete = !assigneeId || assigneeId === activeMember.id;
                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-card border border-border transition-colors hover:border-foreground/15"
                  >
                    <button
                      onClick={() => handleToggle(task.id)}
                      disabled={!canComplete}
                      title={canComplete ? undefined : `Solo puede marcarla ${assignee?.name ?? "quien le toca"}`}
                      className={`w-5 h-5 rounded-full border-2 border-muted-foreground/30 flex-shrink-0 ${!canComplete ? "opacity-40 cursor-not-allowed" : ""}`}
                      aria-label="Marcar tarea"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{task.text}</p>
                      {zone && (
                        <p className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground truncate">
                          <span className="inline-block w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: zone.color }} />
                          {zone.name}
                        </p>
                      )}
                    </div>
                    {assignee && <MemberAvatar member={assignee} index={assigneeIndex} size="xs" />}
                    <span className="text-xs text-muted-foreground flex-shrink-0">{task.points} pts</span>
                  </div>
                );
              })
            )}
          </div>
        )}

        {!selectedIsToday && !selectedIsPast && (
          <div className="space-y-2">
            {selectedUpcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">Nada programado ese día.</p>
            ) : (
              selectedUpcoming.map(({ task, assigneeId }) => {
                const zone = zoneById.get(task.zoneId);
                const assignee = assigneeId ? memberById.get(assigneeId) : undefined;
                const assigneeIndex = assignee ? members.findIndex((m) => m.id === assignee.id) : 0;
                return (
                  <div key={task.id} className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: zone?.color }} />
                    <p className="text-sm text-foreground flex-1 min-w-0 truncate">{task.text}</p>
                    {assignee && <MemberAvatar member={assignee} index={assigneeIndex} size="xs" />}
                    <span className="text-xs text-muted-foreground flex-shrink-0">{task.points} pts</span>
                  </div>
                );
              })
            )}
          </div>
        )}

        {selectedIsPast && (
          <div className="space-y-2">
            {selectedCompletions.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">No se completó ninguna tarea ese día.</p>
            ) : (
              selectedCompletions.map((c) => {
                const task = taskById.get(c.taskId);
                const zone = zoneById.get(c.zoneId);
                const member = c.memberId ? memberById.get(c.memberId) : undefined;
                return (
                  <div key={c.id} className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: zone?.color }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground truncate">{task?.text ?? "Tarea eliminada"}</p>
                      {member && <p className="text-xs text-muted-foreground">{member.name}</p>}
                    </div>
                    <span className="text-xs text-muted-foreground flex-shrink-0">+{c.points} pts</span>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
