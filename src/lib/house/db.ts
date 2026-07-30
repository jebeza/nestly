import type { House, Member, Redemption, Reward, ShoppingItem, Task, TaskCompletion, TaskFrequency, Zone } from "./types";

// Postgres/Supabase rows use snake_case; the rest of the app uses camelCase
// types (see types.ts). These map between the two so the DB shape never
// leaks past this file and lib/house/remote.ts.

export interface HouseRow {
  id: string;
  name: string;
  created_at: string;
}

export interface MemberRow {
  id: string;
  house_id: string;
  name: string;
  created_at: string;
}

export interface ZoneRow {
  id: string;
  house_id: string;
  name: string;
  icon: string;
  color: string;
  created_at: string;
}

export interface TaskRow {
  id: string;
  house_id: string;
  zone_id: string;
  text: string;
  frequency: TaskFrequency;
  interval_days: number | null;
  points: number;
  assignee_ids: string[] | null;
  rotation_index: number;
  rotation_every: number;
  rotation_progress: number;
  due_date: string;
  done: boolean;
  created_at: string;
}

export interface TaskCompletionRow {
  id: string;
  house_id: string;
  task_id: string;
  zone_id: string;
  member_id: string | null;
  points: number;
  previous_due_date: string | null;
  previous_rotation_index: number | null;
  previous_rotation_progress: number | null;
  completed_at: string;
}

export interface ShoppingItemRow {
  id: string;
  house_id: string;
  text: string;
  checked: boolean;
  added_by: string | null;
  checked_by: string | null;
  created_at: string;
  checked_at: string | null;
}

export interface RewardRow {
  id: string;
  house_id: string;
  icon: string;
  title: string;
  cost: number;
  created_at: string;
}

export interface RedemptionRow {
  id: string;
  house_id: string;
  reward_id: string | null;
  reward_title: string;
  reward_icon: string;
  member_id: string;
  member_name: string;
  cost: number;
  redeemed_at: string;
}

export function houseFromRow(row: HouseRow): House {
  return { id: row.id, name: row.name, createdAt: Date.parse(row.created_at) };
}

export function memberFromRow(row: MemberRow): Member {
  return { id: row.id, name: row.name, createdAt: Date.parse(row.created_at) };
}

export function zoneFromRow(row: ZoneRow): Zone {
  return { id: row.id, name: row.name, icon: row.icon, color: row.color, createdAt: Date.parse(row.created_at) };
}

export function taskFromRow(row: TaskRow): Task {
  return {
    id: row.id,
    zoneId: row.zone_id,
    text: row.text,
    frequency: row.frequency,
    intervalDays: row.interval_days ?? undefined,
    points: row.points,
    assigneeIds: row.assignee_ids ?? [],
    rotationIndex: row.rotation_index,
    rotationEvery: row.rotation_every,
    rotationProgress: row.rotation_progress,
    dueDate: row.due_date,
    done: row.done,
    createdAt: Date.parse(row.created_at),
  };
}

export function completionFromRow(row: TaskCompletionRow): TaskCompletion {
  return {
    id: row.id,
    taskId: row.task_id,
    zoneId: row.zone_id,
    memberId: row.member_id ?? undefined,
    points: row.points,
    completedAt: Date.parse(row.completed_at),
  };
}

export function shoppingItemFromRow(row: ShoppingItemRow): ShoppingItem {
  return {
    id: row.id,
    text: row.text,
    checked: row.checked,
    addedBy: row.added_by ?? undefined,
    checkedBy: row.checked_by ?? undefined,
    createdAt: Date.parse(row.created_at),
    checkedAt: row.checked_at ? Date.parse(row.checked_at) : undefined,
  };
}

export function rewardFromRow(row: RewardRow): Reward {
  return { id: row.id, icon: row.icon, title: row.title, cost: row.cost, createdAt: Date.parse(row.created_at) };
}

export function redemptionFromRow(row: RedemptionRow): Redemption {
  return {
    id: row.id,
    rewardId: row.reward_id ?? "",
    rewardTitle: row.reward_title,
    rewardIcon: row.reward_icon,
    memberId: row.member_id,
    memberName: row.member_name,
    cost: row.cost,
    redeemedAt: Date.parse(row.redeemed_at),
  };
}
