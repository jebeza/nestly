import { useCallback, useSyncExternalStore } from "react";
import * as storage from "./storage";
import type { NewTaskInput } from "./storage";
import type { Task } from "./types";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("nestly:storage", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("nestly:storage", onChange);
  };
}

export function useHouses() {
  return useSyncExternalStore(subscribe, storage.listHouses);
}

export function useHouse(code: string | undefined) {
  return useSyncExternalStore(subscribe, () => (code ? storage.getHouse(code) : undefined));
}

// ─── Members & active profile ───────────────────────────────────────────

export function useMembers(code: string | undefined) {
  const members = useSyncExternalStore(subscribe, () => (code ? storage.listMembers(code) : []));

  const add = useCallback((name: string) => (code ? storage.addMember(code, name) : undefined), [code]);
  const remove = useCallback((memberId: string) => code && storage.removeMember(code, memberId), [code]);

  return { members, add, remove };
}

export function useActiveMember(code: string | undefined) {
  const member = useSyncExternalStore(subscribe, () => (code ? storage.getActiveMember(code) : undefined));
  const switchTo = useCallback((memberId: string) => code && storage.setActiveMemberId(code, memberId), [code]);
  const exit = useCallback(() => code && storage.clearActiveMemberId(code), [code]);

  return [member, switchTo, exit] as const;
}

// ─── Zones ───────────────────────────────────────────────────────────────

export function useZones(code: string | undefined) {
  const zones = useSyncExternalStore(subscribe, () => (code ? storage.listZones(code) : []));

  const add = useCallback(
    (input: Parameters<typeof storage.addZone>[1]) => (code ? storage.addZone(code, input) : undefined),
    [code],
  );
  const update = useCallback(
    (zoneId: string, patch: Parameters<typeof storage.updateZone>[2]) => code && storage.updateZone(code, zoneId, patch),
    [code],
  );
  const remove = useCallback((zoneId: string) => (code ? storage.removeZone(code, zoneId) : false), [code]);

  return { zones, add, update, remove };
}

// ─── Tasks ───────────────────────────────────────────────────────────────

export function useTasks(code: string | undefined) {
  const tasks = useSyncExternalStore(subscribe, () => (code ? storage.listTasks(code) : []));

  const add = useCallback((input: NewTaskInput) => (code ? storage.addTask(code, input) : undefined), [code]);
  const update = useCallback((taskId: string, patch: Partial<Task>) => code && storage.updateTask(code, taskId, patch), [code]);
  const remove = useCallback((taskId: string) => code && storage.removeTask(code, taskId), [code]);
  const toggle = useCallback((taskId: string) => code && storage.toggleTaskCompletion(code, taskId), [code]);

  return { tasks, add, update, remove, toggle };
}

export function useCompletions(code: string | undefined) {
  return useSyncExternalStore(subscribe, () => (code ? storage.listCompletions(code) : []));
}

// ─── Rewards & redemptions ───────────────────────────────────────────────

export function useRewards(code: string | undefined) {
  const rewards = useSyncExternalStore(subscribe, () => (code ? storage.listRewards(code) : []));

  const add = useCallback(
    (input: Parameters<typeof storage.addReward>[1]) => (code ? storage.addReward(code, input) : undefined),
    [code],
  );
  const remove = useCallback((rewardId: string) => code && storage.removeReward(code, rewardId), [code]);
  const redeem = useCallback((rewardId: string) => (code ? storage.redeemReward(code, rewardId) : null), [code]);

  return { rewards, add, remove, redeem };
}

export function useRedemptions(code: string | undefined) {
  return useSyncExternalStore(subscribe, () => (code ? storage.listRedemptions(code) : []));
}
