import { addDays, addMonths, format, isToday, isTomorrow, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import type { Task, TaskFrequency } from "./types";

export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function frequencyLabel(frequency: TaskFrequency, intervalDays?: number): string | null {
  switch (frequency) {
    case "once":
      return null;
    case "daily":
      return "Diaria";
    case "weekly":
      return "Semanal";
    case "monthly":
      return "Mensual";
    case "custom":
      return `Cada ${intervalDays ?? 1} días`;
  }
}

export function nextDueDate(frequency: TaskFrequency, intervalDays: number | undefined, from: Date): string {
  switch (frequency) {
    case "daily":
      return format(addDays(from, 1), "yyyy-MM-dd");
    case "weekly":
      return format(addDays(from, 7), "yyyy-MM-dd");
    case "monthly":
      return format(addMonths(from, 1), "yyyy-MM-dd");
    case "custom":
      return format(addDays(from, Math.max(1, intervalDays ?? 1)), "yyyy-MM-dd");
    case "once":
    default:
      return format(from, "yyyy-MM-dd");
  }
}

/** Whose turn it is right now, given the task's rotation pool and current position in it. */
export function currentAssigneeId(task: Pick<Task, "assigneeIds" | "rotationIndex">): string | undefined {
  if (task.assigneeIds.length === 0) return undefined;
  return task.assigneeIds[task.rotationIndex % task.assigneeIds.length];
}

/** Rotation state after one more completion — advances to the next person once rotationEvery is reached. */
export function advanceRotation(
  task: Pick<Task, "assigneeIds" | "rotationIndex" | "rotationEvery" | "rotationProgress">,
): { rotationIndex: number; rotationProgress: number } {
  if (task.assigneeIds.length === 0) return { rotationIndex: 0, rotationProgress: 0 };
  const progress = task.rotationProgress + 1;
  if (progress >= Math.max(1, task.rotationEvery)) {
    return { rotationIndex: (task.rotationIndex + 1) % task.assigneeIds.length, rotationProgress: 0 };
  }
  return { rotationIndex: task.rotationIndex, rotationProgress: progress };
}

export function isTaskPending(task: Task): boolean {
  if (task.frequency === "once") return !task.done;
  return task.dueDate <= todayISO();
}

export function dueLabel(dueDate: string): string {
  const date = parseISO(dueDate);
  if (isToday(date)) return "Hoy";
  if (isTomorrow(date)) return "Mañana";
  return format(date, "d MMM", { locale: es });
}
