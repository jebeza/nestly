import type { House, Member, Redemption, Reward, Task, TaskFrequency, TaskCompletion, Zone } from "./types";
import { generateEntityId, generateHouseCode } from "./id";
import { DEFAULT_ZONES } from "./catalog";
import { nextDueDate, todayISO } from "./recurrence";
import { memberPoints } from "./stats";

const HOUSES_KEY = "nestly:houses";
const membersKey = (code: string) => `nestly:members:${code}`;
const activeMemberKey = (code: string) => `nestly:active-member:${code}`;
const zonesKey = (code: string) => `nestly:zones:${code}`;
const tasksKey = (code: string) => `nestly:tasks:${code}`;
const completionsKey = (code: string) => `nestly:completions:${code}`;
const rewardsKey = (code: string) => `nestly:rewards:${code}`;
const redemptionsKey = (code: string) => `nestly:redemptions:${code}`;

// Caches the parsed value per key so repeated reads of unchanged data return
// the same reference — required by useSyncExternalStore, which otherwise
// treats a freshly-parsed (but deep-equal) array/object as a new snapshot
// on every render and loops forever.
const parsedCache = new Map<string, { raw: string | null; parsed: unknown }>();

function read<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  const cached = parsedCache.get(key);
  if (cached && cached.raw === raw) {
    return cached.parsed as T;
  }

  let parsed: T;
  try {
    parsed = raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    parsed = fallback;
  }
  parsedCache.set(key, { raw, parsed });
  return parsed;
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
  // Lets other hooks/tabs listening via the "storage" event react even
  // though same-tab writes don't trigger it natively.
  window.dispatchEvent(new CustomEvent("nestly:storage", { detail: key }));
}

function remove(key: string) {
  localStorage.removeItem(key);
  window.dispatchEvent(new CustomEvent("nestly:storage", { detail: key }));
}

function seedHouseData(code: string) {
  if (!localStorage.getItem(zonesKey(code))) {
    write<Zone[]>(
      zonesKey(code),
      DEFAULT_ZONES.map((z) => ({ id: generateEntityId(), createdAt: Date.now(), ...z })),
    );
  }
  if (!localStorage.getItem(tasksKey(code))) write<Task[]>(tasksKey(code), []);
  if (!localStorage.getItem(completionsKey(code))) write<TaskCompletion[]>(completionsKey(code), []);
  if (!localStorage.getItem(rewardsKey(code))) write<Reward[]>(rewardsKey(code), []);
  if (!localStorage.getItem(redemptionsKey(code))) write<Redemption[]>(redemptionsKey(code), []);
}

// ─── Houses ──────────────────────────────────────────────────────────────

export function listHouses(): House[] {
  return read<House[]>(HOUSES_KEY, []);
}

export function getHouse(code: string): House | undefined {
  return listHouses().find((h) => h.id === code);
}

function saveHouse(house: House) {
  const houses = listHouses().filter((h) => h.id !== house.id);
  write(HOUSES_KEY, [...houses, house]);
}

export function createHouse(name: string, hostName: string): House {
  let code = generateHouseCode();
  while (getHouse(code)) code = generateHouseCode();

  const house: House = { id: code, name, createdAt: Date.now() };
  saveHouse(house);
  seedHouseData(code);

  const host = addMember(code, hostName);
  setActiveMemberId(code, host.id);

  return house;
}

/**
 * Local-first join: this device doesn't yet receive the host's real data
 * (no sync backend), so it creates its own local copy of the house shell,
 * ready to be filled once a backend is wired up.
 */
export function joinHouseShell(code: string, houseName: string, memberName: string): House {
  const existing = getHouse(code);
  const house: House = existing ?? {
    id: code,
    name: houseName,
    createdAt: Date.now(),
    joinedAsGuest: true,
  };
  saveHouse(house);
  seedHouseData(code);

  const member = addMember(code, memberName);
  setActiveMemberId(code, member.id);

  return house;
}

export function leaveHouse(code: string) {
  write(HOUSES_KEY, listHouses().filter((h) => h.id !== code));
  remove(membersKey(code));
  remove(activeMemberKey(code));
  remove(zonesKey(code));
  remove(tasksKey(code));
  remove(completionsKey(code));
  remove(rewardsKey(code));
  remove(redemptionsKey(code));
}

// ─── Members & active profile ───────────────────────────────────────────

export function listMembers(code: string): Member[] {
  return read<Member[]>(membersKey(code), []);
}

export function addMember(code: string, name: string): Member {
  const member: Member = { id: generateEntityId(), name, createdAt: Date.now() };
  write(membersKey(code), [...listMembers(code), member]);
  return member;
}

export function removeMember(code: string, memberId: string) {
  write(membersKey(code), listMembers(code).filter((m) => m.id !== memberId));
  write(
    tasksKey(code),
    listTasks(code).map((t) => (t.assigneeId === memberId ? { ...t, assigneeId: undefined } : t)),
  );
  if (getActiveMemberId(code) === memberId) {
    remove(activeMemberKey(code));
  }
}

export function getActiveMemberId(code: string): string | undefined {
  return read<string | undefined>(activeMemberKey(code), undefined);
}

export function setActiveMemberId(code: string, memberId: string) {
  write(activeMemberKey(code), memberId);
}

export function clearActiveMemberId(code: string) {
  remove(activeMemberKey(code));
}

export function getActiveMember(code: string): Member | undefined {
  const id = getActiveMemberId(code);
  return id ? listMembers(code).find((m) => m.id === id) : undefined;
}

// ─── Zones ───────────────────────────────────────────────────────────────

export function listZones(code: string): Zone[] {
  return read<Zone[]>(zonesKey(code), []);
}

export function addZone(code: string, input: Pick<Zone, "name" | "icon" | "color">): Zone {
  const zone: Zone = { id: generateEntityId(), createdAt: Date.now(), ...input };
  write(zonesKey(code), [...listZones(code), zone]);
  return zone;
}

export function updateZone(code: string, zoneId: string, patch: Partial<Pick<Zone, "name" | "icon" | "color">>) {
  write(
    zonesKey(code),
    listZones(code).map((z) => (z.id === zoneId ? { ...z, ...patch } : z)),
  );
}

/** Returns false without deleting when the zone still has tasks in it. */
export function removeZone(code: string, zoneId: string): boolean {
  if (listTasks(code).some((t) => t.zoneId === zoneId)) return false;
  write(zonesKey(code), listZones(code).filter((z) => z.id !== zoneId));
  return true;
}

// ─── Tasks ───────────────────────────────────────────────────────────────

export interface NewTaskInput {
  zoneId: string;
  text: string;
  frequency: TaskFrequency;
  intervalDays?: number;
  points: number;
  assigneeId?: string;
}

export function listTasks(code: string): Task[] {
  return read<Task[]>(tasksKey(code), []);
}

export function addTask(code: string, input: NewTaskInput): Task {
  const task: Task = { id: generateEntityId(), createdAt: Date.now(), dueDate: todayISO(), done: false, ...input };
  write(tasksKey(code), [...listTasks(code), task]);
  return task;
}

export function updateTask(code: string, taskId: string, patch: Partial<Task>) {
  write(
    tasksKey(code),
    listTasks(code).map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
  );
}

export function removeTask(code: string, taskId: string) {
  write(tasksKey(code), listTasks(code).filter((t) => t.id !== taskId));
}

function logCompletion(code: string, task: Task) {
  const completion: TaskCompletion = {
    id: generateEntityId(),
    taskId: task.id,
    zoneId: task.zoneId,
    memberId: task.assigneeId ?? getActiveMemberId(code),
    points: task.points,
    completedAt: Date.now(),
  };
  write(completionsKey(code), [...listCompletions(code), completion]);
}

/**
 * "once" tasks flip a persistent done flag, so the checkbox can be undone.
 * Recurring tasks have no undo: every tap logs a completion and pushes the
 * schedule forward from today (early completion is allowed on purpose).
 */
export function toggleTaskCompletion(code: string, taskId: string) {
  const task = listTasks(code).find((t) => t.id === taskId);
  if (!task) return;

  if (task.frequency === "once") {
    if (task.done) {
      const completions = listCompletions(code);
      const lastIndex = completions.map((c) => c.taskId).lastIndexOf(taskId);
      if (lastIndex !== -1) write(completionsKey(code), completions.filter((_, i) => i !== lastIndex));
      updateTask(code, taskId, { done: false });
    } else {
      logCompletion(code, task);
      updateTask(code, taskId, { done: true });
    }
    return;
  }

  logCompletion(code, task);
  updateTask(code, taskId, { dueDate: nextDueDate(task.frequency, task.intervalDays, new Date()) });
}

// ─── Completions (history, feeds stats) ─────────────────────────────────

export function listCompletions(code: string): TaskCompletion[] {
  return read<TaskCompletion[]>(completionsKey(code), []);
}

// ─── Rewards & redemptions ───────────────────────────────────────────────

export function listRewards(code: string): Reward[] {
  return read<Reward[]>(rewardsKey(code), []);
}

export function addReward(code: string, input: Pick<Reward, "icon" | "title" | "cost">): Reward {
  const reward: Reward = { id: generateEntityId(), createdAt: Date.now(), ...input };
  write(rewardsKey(code), [...listRewards(code), reward]);
  return reward;
}

export function removeReward(code: string, rewardId: string) {
  write(rewardsKey(code), listRewards(code).filter((r) => r.id !== rewardId));
}

export function listRedemptions(code: string): Redemption[] {
  return read<Redemption[]>(redemptionsKey(code), []);
}

/** Redeems using the active member's own balance. Returns null if there aren't enough points. */
export function redeemReward(code: string, rewardId: string): Redemption | null {
  const reward = listRewards(code).find((r) => r.id === rewardId);
  const member = getActiveMember(code);
  if (!reward || !member) return null;

  const { available } = memberPoints(listCompletions(code), listRedemptions(code), member.id);
  if (available < reward.cost) return null;

  const redemption: Redemption = {
    id: generateEntityId(),
    rewardId: reward.id,
    rewardTitle: reward.title,
    rewardIcon: reward.icon,
    memberId: member.id,
    memberName: member.name,
    cost: reward.cost,
    redeemedAt: Date.now(),
  };
  write(redemptionsKey(code), [...listRedemptions(code), redemption]);
  return redemption;
}
