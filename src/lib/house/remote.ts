import { supabase } from "@/lib/supabase/client";
import { ensureAnonSession } from "@/lib/supabase/session";
import { generateHouseCode } from "./id";
import { DEFAULT_ZONES } from "./catalog";
import { advanceRotation, currentAssigneeId, nextDueDate, todayISO } from "./recurrence";
import { memberPoints } from "./stats";
import { getActiveMemberId } from "./localDevice";
import {
  completionFromRow,
  houseFromRow,
  memberFromRow,
  redemptionFromRow,
  rewardFromRow,
  taskFromRow,
  zoneFromRow,
  type HouseRow,
  type MemberRow,
  type RedemptionRow,
  type RewardRow,
  type TaskCompletionRow,
  type TaskRow,
  type ZoneRow,
} from "./db";
import type { House, Member, Redemption, Reward, Task, TaskCompletion, TaskFrequency, Zone } from "./types";

export interface NewTaskInput {
  zoneId: string;
  text: string;
  frequency: TaskFrequency;
  intervalDays?: number;
  points: number;
  assigneeIds?: string[];
  /** How many completions each person in the rotation does before the turn passes on. Default 1. */
  rotationEvery?: number;
}

// ─── Houses ──────────────────────────────────────────────────────────────

export async function getHouse(code: string): Promise<House | null> {
  const { data } = await supabase.from("houses").select("*").eq("id", code).maybeSingle();
  return data ? houseFromRow(data as HouseRow) : null;
}

export async function getHousesByCodes(codes: string[]): Promise<House[]> {
  if (codes.length === 0) return [];
  const { data, error } = await supabase.from("houses").select("*").in("id", codes);
  if (error || !data) return [];
  return (data as HouseRow[]).map(houseFromRow);
}

/**
 * Grants this device's session access to a house it already knows the code
 * of, idempotently. Called defensively whenever a house is opened — not
 * just from the join flow — so a device with a stale local "I'm already in
 * this house" record (e.g. from before house_access existed, or if it was
 * somehow lost) gets it re-established instead of failing RLS on the next
 * write with no clear way to recover.
 */
export async function ensureHouseAccess(code: string): Promise<void> {
  await ensureAnonSession();
  const { error } = await supabase.rpc("join_house", { p_id: code });
  if (error) throw error;
}

async function seedDefaultZones(houseId: string) {
  const rows = DEFAULT_ZONES.map((z) => ({ house_id: houseId, name: z.name, icon: z.icon, color: z.color }));
  await supabase.from("zones").insert(rows);
}

export async function createHouse(name: string, hostName: string): Promise<{ house: House; member: Member }> {
  await ensureAnonSession();

  let code = generateHouseCode();
  for (let attempts = 0; attempts < 5 && (await getHouse(code)); attempts++) {
    code = generateHouseCode();
  }

  const { error } = await supabase.rpc("create_house", { p_id: code, p_name: name });
  if (error) throw error;

  await seedDefaultZones(code);
  const member = await addMember(code, hostName);

  return { house: { id: code, name, createdAt: Date.now() }, member };
}

/** Joins an existing house, or creates its shell if this is the first device to open the invite. */
export async function joinHouse(code: string, houseNameHint: string, memberName: string): Promise<{ house: House; member: Member }> {
  await ensureAnonSession();

  let house = await getHouse(code);
  if (!house) {
    const { error } = await supabase.rpc("create_house", { p_id: code, p_name: houseNameHint });
    if (error) throw error;
    await seedDefaultZones(code);
    house = { id: code, name: houseNameHint, createdAt: Date.now() };
  } else {
    const { error } = await supabase.rpc("join_house", { p_id: code });
    if (error) throw error;
  }

  const member = await addMember(code, memberName);
  return { house, member };
}

// ─── Members ─────────────────────────────────────────────────────────────

export async function listMembers(code: string): Promise<Member[]> {
  const { data, error } = await supabase.from("members").select("*").eq("house_id", code).order("created_at");
  if (error || !data) return [];
  return (data as MemberRow[]).map(memberFromRow);
}

export async function addMember(code: string, name: string): Promise<Member> {
  const { data, error } = await supabase.from("members").insert({ house_id: code, name }).select().single();
  if (error || !data) throw error ?? new Error("No se pudo añadir el miembro");
  return memberFromRow(data as MemberRow);
}

export async function removeMember(code: string, memberId: string): Promise<void> {
  const { error } = await supabase.from("members").delete().eq("id", memberId).eq("house_id", code);
  if (error) throw error;
}

// ─── Zones ───────────────────────────────────────────────────────────────

export async function listZones(code: string): Promise<Zone[]> {
  const { data, error } = await supabase.from("zones").select("*").eq("house_id", code).order("created_at");
  if (error || !data) return [];
  return (data as ZoneRow[]).map(zoneFromRow);
}

export async function addZone(code: string, input: Pick<Zone, "name" | "icon" | "color">): Promise<Zone> {
  const { data, error } = await supabase.from("zones").insert({ house_id: code, ...input }).select().single();
  if (error || !data) throw error ?? new Error("No se pudo añadir la zona");
  return zoneFromRow(data as ZoneRow);
}

export async function updateZone(code: string, zoneId: string, patch: Partial<Pick<Zone, "name" | "icon" | "color">>): Promise<void> {
  const { error } = await supabase.from("zones").update(patch).eq("id", zoneId).eq("house_id", code);
  if (error) throw error;
}

/** Returns false without deleting when the zone still has tasks in it. */
export async function removeZone(code: string, zoneId: string): Promise<boolean> {
  const { count } = await supabase.from("tasks").select("id", { count: "exact", head: true }).eq("zone_id", zoneId);
  if (count && count > 0) return false;
  const { error } = await supabase.from("zones").delete().eq("id", zoneId).eq("house_id", code);
  if (error) throw error;
  return true;
}

// ─── Tasks ───────────────────────────────────────────────────────────────

export async function listTasks(code: string): Promise<Task[]> {
  const { data, error } = await supabase.from("tasks").select("*").eq("house_id", code).order("created_at");
  if (error || !data) return [];
  return (data as TaskRow[]).map(taskFromRow);
}

async function getTask(code: string, taskId: string): Promise<Task | null> {
  const { data } = await supabase.from("tasks").select("*").eq("id", taskId).eq("house_id", code).maybeSingle();
  return data ? taskFromRow(data as TaskRow) : null;
}

export async function addTask(code: string, input: NewTaskInput): Promise<Task> {
  const row = {
    house_id: code,
    zone_id: input.zoneId,
    text: input.text,
    frequency: input.frequency,
    interval_days: input.intervalDays ?? null,
    points: input.points,
    assignee_ids: input.assigneeIds ?? [],
    rotation_index: 0,
    rotation_every: Math.max(1, input.rotationEvery ?? 1),
    rotation_progress: 0,
    due_date: todayISO(),
    done: false,
  };
  const { data, error } = await supabase.from("tasks").insert(row).select().single();
  if (error || !data) throw error ?? new Error("No se pudo añadir la tarea");
  return taskFromRow(data as TaskRow);
}

export async function updateTask(code: string, taskId: string, patch: Partial<Task>): Promise<void> {
  const row: Record<string, unknown> = {};
  if (patch.text !== undefined) row.text = patch.text;
  if (patch.zoneId !== undefined) row.zone_id = patch.zoneId;
  if (patch.frequency !== undefined) row.frequency = patch.frequency;
  if ("intervalDays" in patch) row.interval_days = patch.intervalDays ?? null;
  if (patch.points !== undefined) row.points = patch.points;
  if (patch.assigneeIds !== undefined) row.assignee_ids = patch.assigneeIds;
  if (patch.rotationIndex !== undefined) row.rotation_index = patch.rotationIndex;
  if (patch.rotationEvery !== undefined) row.rotation_every = Math.max(1, patch.rotationEvery);
  if (patch.rotationProgress !== undefined) row.rotation_progress = patch.rotationProgress;
  if (patch.dueDate !== undefined) row.due_date = patch.dueDate;
  if ("done" in patch) row.done = patch.done ?? false;
  const { error } = await supabase.from("tasks").update(row).eq("id", taskId).eq("house_id", code);
  if (error) throw error;
}

export async function removeTask(code: string, taskId: string): Promise<void> {
  const { error } = await supabase.from("tasks").delete().eq("id", taskId).eq("house_id", code);
  if (error) throw error;
}

async function logCompletion(code: string, task: Task) {
  await supabase.from("task_completions").insert({
    house_id: code,
    task_id: task.id,
    zone_id: task.zoneId,
    member_id: currentAssigneeId(task) ?? getActiveMemberId(code) ?? null,
    points: task.points,
  });
}

async function removeLastCompletion(code: string, taskId: string) {
  const { data } = await supabase
    .from("task_completions")
    .select("id")
    .eq("house_id", code)
    .eq("task_id", taskId)
    .order("completed_at", { ascending: false })
    .limit(1);
  const last = data?.[0];
  if (last) await supabase.from("task_completions").delete().eq("id", last.id);
}

/**
 * "once" tasks flip a persistent done flag, so the checkbox can be undone.
 * Recurring tasks have no undo: every tap logs a completion and pushes the
 * schedule forward from today (early completion is allowed on purpose).
 */
export async function toggleTaskCompletion(code: string, taskId: string): Promise<void> {
  const task = await getTask(code, taskId);
  if (!task) return;

  if (task.frequency === "once") {
    if (task.done) {
      await removeLastCompletion(code, taskId);
      await updateTask(code, taskId, { done: false });
    } else {
      await logCompletion(code, task);
      await updateTask(code, taskId, { done: true });
    }
    return;
  }

  await logCompletion(code, task);
  const { rotationIndex, rotationProgress } = advanceRotation(task);
  await updateTask(code, taskId, {
    dueDate: nextDueDate(task.frequency, task.intervalDays, new Date()),
    rotationIndex,
    rotationProgress,
  });
}

// ─── Completions (history, feeds stats) ─────────────────────────────────

export async function listCompletions(code: string): Promise<TaskCompletion[]> {
  const { data, error } = await supabase.from("task_completions").select("*").eq("house_id", code).order("completed_at");
  if (error || !data) return [];
  return (data as TaskCompletionRow[]).map(completionFromRow);
}

// ─── Rewards & redemptions ───────────────────────────────────────────────

export async function listRewards(code: string): Promise<Reward[]> {
  const { data, error } = await supabase.from("rewards").select("*").eq("house_id", code).order("created_at");
  if (error || !data) return [];
  return (data as RewardRow[]).map(rewardFromRow);
}

export async function addReward(code: string, input: Pick<Reward, "icon" | "title" | "cost">): Promise<Reward> {
  const { data, error } = await supabase.from("rewards").insert({ house_id: code, ...input }).select().single();
  if (error || !data) throw error ?? new Error("No se pudo añadir la recompensa");
  return rewardFromRow(data as RewardRow);
}

export async function removeReward(code: string, rewardId: string): Promise<void> {
  const { error } = await supabase.from("rewards").delete().eq("id", rewardId).eq("house_id", code);
  if (error) throw error;
}

export async function listRedemptions(code: string): Promise<Redemption[]> {
  const { data, error } = await supabase.from("redemptions").select("*").eq("house_id", code).order("redeemed_at");
  if (error || !data) return [];
  return (data as RedemptionRow[]).map(redemptionFromRow);
}

/** Redeems using the active member's own balance. Returns null if there aren't enough points. */
export async function redeemReward(code: string, rewardId: string): Promise<Redemption | null> {
  const activeMemberId = getActiveMemberId(code);
  if (!activeMemberId) return null;

  const [{ data: rewardRow }, members, completions, redemptions] = await Promise.all([
    supabase.from("rewards").select("*").eq("id", rewardId).eq("house_id", code).maybeSingle(),
    listMembers(code),
    listCompletions(code),
    listRedemptions(code),
  ]);
  const reward = rewardRow ? rewardFromRow(rewardRow as RewardRow) : null;
  const member = members.find((m) => m.id === activeMemberId);
  if (!reward || !member) return null;

  const { available } = memberPoints(completions, redemptions, member.id);
  if (available < reward.cost) return null;

  const { data, error } = await supabase
    .from("redemptions")
    .insert({
      house_id: code,
      reward_id: reward.id,
      reward_title: reward.title,
      reward_icon: reward.icon,
      member_id: member.id,
      member_name: member.name,
      cost: reward.cost,
    })
    .select()
    .single();
  if (error || !data) return null;
  return redemptionFromRow(data as RedemptionRow);
}
