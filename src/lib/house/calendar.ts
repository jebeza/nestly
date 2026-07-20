import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { advanceRotation, currentAssigneeId } from "./recurrence";
import type { Task } from "./types";

export interface TaskOccurrence {
  date: Date;
  assigneeId?: string;
}

/** All occurrences of a task that fall within [rangeStart, rangeEnd] (inclusive, day precision), with whose turn it is projected to be for each. */
export function projectOccurrences(task: Task, rangeStart: Date, rangeEnd: Date): TaskOccurrence[] {
  const start = startOfDay(rangeStart);
  const end = startOfDay(rangeEnd);
  const occurrences: TaskOccurrence[] = [];

  if (task.frequency === "once") {
    if (task.done) return occurrences;
    const due = startOfDay(parseISO(task.dueDate));
    const shown = due < start ? start : due;
    if (shown >= start && shown <= end) occurrences.push({ date: shown, assigneeId: currentAssigneeId(task) });
    return occurrences;
  }

  const today = startOfDay(new Date());
  let cursor = startOfDay(parseISO(task.dueDate));
  if (cursor < today) cursor = today; // overdue occurrences surface on today, like the task list does

  const step = task.frequency === "daily" ? 1 : task.frequency === "weekly" ? 7 : task.frequency === "custom" ? Math.max(1, task.intervalDays ?? 1) : null;

  let rotation = { rotationIndex: task.rotationIndex, rotationProgress: task.rotationProgress };
  let guard = 0;
  while (cursor <= end && guard < 500) {
    guard++;
    if (cursor >= start) occurrences.push({ date: cursor, assigneeId: currentAssigneeId({ assigneeIds: task.assigneeIds, ...rotation }) });
    rotation = advanceRotation({ assigneeIds: task.assigneeIds, rotationEvery: task.rotationEvery, ...rotation });
    cursor = task.frequency === "monthly" ? addMonths(cursor, 1) : addDays(cursor, step ?? 1);
  }

  return occurrences;
}

export interface MonthGridDay {
  date: Date;
  inCurrentMonth: boolean;
}

/** A calendar grid (Monday-first) covering the given month, including the leading/trailing days. */
export function buildMonthGrid(monthAnchor: Date): MonthGridDay[] {
  const gridStart = startOfWeek(startOfMonth(monthAnchor), { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(monthAnchor), { weekStartsOn: 1 });
  return eachDayOfInterval({ start: gridStart, end: gridEnd }).map((date) => ({
    date,
    inCurrentMonth: date.getMonth() === monthAnchor.getMonth(),
  }));
}

export function isSameCalendarDay(a: Date, b: Date): boolean {
  return isSameDay(a, b);
}

export function dayKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}
