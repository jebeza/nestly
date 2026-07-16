import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import type { Member, TaskCompletion, Zone } from "./types";

export const LEVEL_STEP = 100;

export function levelForPoints(points: number) {
  const level = Math.floor(points / LEVEL_STEP) + 1;
  const progress = points % LEVEL_STEP;
  return { level, progress, threshold: LEVEL_STEP };
}

function toDateKey(timestamp: number): string {
  return format(timestamp, "yyyy-MM-dd");
}

/** Longest and current run of consecutive calendar days present in `dates`. */
export function computeStreaks(dates: string[]): { current: number; best: number } {
  const unique = Array.from(new Set(dates)).sort();
  if (unique.length === 0) return { current: 0, best: 0 };

  let best = 1;
  let run = 1;
  for (let i = 1; i < unique.length; i++) {
    const gap = differenceInCalendarDays(parseISO(unique[i]), parseISO(unique[i - 1]));
    run = gap === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  }

  const todayKey = format(new Date(), "yyyy-MM-dd");
  const yesterdayKey = format(addDays(new Date(), -1), "yyyy-MM-dd");
  const lastKey = unique[unique.length - 1];
  let current = 0;
  if (lastKey === todayKey || lastKey === yesterdayKey) {
    current = 1;
    for (let i = unique.length - 1; i > 0; i--) {
      const gap = differenceInCalendarDays(parseISO(unique[i]), parseISO(unique[i - 1]));
      if (gap === 1) current++;
      else break;
    }
  }

  return { current, best };
}

export function memberStreak(completions: TaskCompletion[], memberId: string) {
  const dates = completions.filter((c) => c.memberId === memberId).map((c) => toDateKey(c.completedAt));
  return computeStreaks(dates);
}

export function houseStreak(completions: TaskCompletion[]) {
  return computeStreaks(completions.map((c) => toDateKey(c.completedAt)));
}

export function last14DaysActivity(completions: TaskCompletion[]) {
  const days: { date: string; label: string; count: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const day = addDays(new Date(), -i);
    const key = format(day, "yyyy-MM-dd");
    days.push({ date: key, label: format(day, "d"), count: 0 });
  }
  const byKey = new Map(days.map((d) => [d.date, d]));
  for (const c of completions) {
    const key = toDateKey(c.completedAt);
    const entry = byKey.get(key);
    if (entry) entry.count++;
  }
  return days;
}

export function completionsByZone(completions: TaskCompletion[], zones: Zone[]) {
  return zones
    .map((zone) => ({
      zone,
      count: completions.filter((c) => c.zoneId === zone.id).length,
    }))
    .sort((a, b) => b.count - a.count);
}

export function pointsByMember(completions: TaskCompletion[], members: Member[]) {
  return members
    .map((member) => ({
      member,
      points: completions.filter((c) => c.memberId === member.id).reduce((sum, c) => sum + c.points, 0),
    }))
    .sort((a, b) => b.points - a.points);
}

export function memberPoints(completions: TaskCompletion[], redemptions: { memberId: string; cost: number }[], memberId: string) {
  const earned = completions.filter((c) => c.memberId === memberId).reduce((sum, c) => sum + c.points, 0);
  const spent = redemptions.filter((r) => r.memberId === memberId).reduce((sum, r) => sum + r.cost, 0);
  return { earned, spent, available: earned - spent };
}
