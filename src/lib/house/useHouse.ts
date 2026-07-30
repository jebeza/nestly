import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";
import * as remote from "./remote";
import type { NewTaskInput } from "./remote";
import * as local from "./localDevice";
import {
  completionFromRow,
  houseFromRow,
  memberFromRow,
  redemptionFromRow,
  rewardFromRow,
  shoppingItemFromRow,
  taskFromRow,
  zoneFromRow,
  type HouseRow,
  type MemberRow,
  type RedemptionRow,
  type RewardRow,
  type ShoppingItemRow,
  type TaskCompletionRow,
  type TaskRow,
  type ZoneRow,
} from "./db";
import type { House, Member, Redemption, Reward, ShoppingItem, Task, TaskCompletion, Zone } from "./types";

// ─── Generic realtime list: fetch once, then keep in sync via Supabase's
// postgres_changes stream. Every house-scoped table (members/zones/tasks/
// completions/rewards/redemptions) follows this exact same shape. ─────────

function useRealtimeRows<Row extends { id: string }, T extends { id: string }>(
  table: string,
  code: string | undefined,
  fromRow: (row: Row) => T,
): { rows: T[]; loading: boolean } {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!code) {
      setRows([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    supabase
      .from(table)
      .select("*")
      .eq("house_id", code)
      .then(({ data }) => {
        if (cancelled) return;
        setRows(((data ?? []) as Row[]).map(fromRow));
        setLoading(false);
      });

    const channel = supabase
      .channel(`${table}:${code}:${crypto.randomUUID()}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table, filter: `house_id=eq.${code}` },
        (payload: RealtimePostgresChangesPayload<Row>) => {
          setRows((prev) => {
            if (payload.eventType === "DELETE") {
              const oldId = (payload.old as Partial<Row>).id;
              return prev.filter((r) => r.id !== oldId);
            }
            const next = fromRow(payload.new as Row);
            const exists = prev.some((r) => r.id === next.id);
            return exists ? prev.map((r) => (r.id === next.id ? next : r)) : [...prev, next];
          });
        },
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [table, code, fromRow]);

  return { rows, loading };
}

// ─── Houses ──────────────────────────────────────────────────────────────

/** "Tus casas": houses this device has created/joined before, per the local bookmark list. */
export function useHouses() {
  const knownCodes = useSyncExternalStore(local.subscribeLocalDevice, local.listKnownHouseCodes);
  const [houses, setHouses] = useState<House[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    remote.getHousesByCodes(knownCodes).then((result) => {
      if (!cancelled) {
        setHouses(result);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [knownCodes]);

  return { houses, loading };
}

/** undefined while loading, null if it doesn't exist, otherwise the house. */
export function useHouse(code: string | undefined): House | null | undefined {
  const [house, setHouse] = useState<House | null | undefined>(undefined);

  useEffect(() => {
    if (!code) {
      setHouse(null);
      return;
    }

    let cancelled = false;
    setHouse(undefined);
    remote.getHouse(code).then((result) => {
      if (!cancelled) setHouse(result);
    });

    const channel = supabase
      .channel(`houses:${code}:${crypto.randomUUID()}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "houses", filter: `id=eq.${code}` },
        (payload: RealtimePostgresChangesPayload<HouseRow>) => {
          setHouse(payload.eventType === "DELETE" ? null : houseFromRow(payload.new as HouseRow));
        },
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [code]);

  return house;
}

// ─── Members & active profile ───────────────────────────────────────────

export function useMembers(code: string | undefined) {
  const { rows: members, loading } = useRealtimeRows<MemberRow, Member>("members", code, memberFromRow);

  const add = useCallback((name: string) => (code ? remote.addMember(code, name) : Promise.resolve(undefined)), [code]);
  const remove = useCallback((memberId: string) => (code ? remote.removeMember(code, memberId) : Promise.resolve()), [code]);

  return { members, loading, add, remove };
}

export function useActiveMember(code: string | undefined) {
  const { members } = useMembers(code);
  const activeMemberId = useSyncExternalStore(local.subscribeLocalDevice, () => (code ? local.getActiveMemberId(code) : undefined));
  const member = members.find((m) => m.id === activeMemberId);

  const switchTo = useCallback(
    (memberId: string) => {
      if (code) local.setActiveMemberId(code, memberId);
    },
    [code],
  );
  const exit = useCallback(() => {
    if (code) local.clearActiveMemberId(code);
  }, [code]);

  return [member, switchTo, exit] as const;
}

// ─── Zones ───────────────────────────────────────────────────────────────

export function useZones(code: string | undefined) {
  const { rows: zones, loading } = useRealtimeRows<ZoneRow, Zone>("zones", code, zoneFromRow);

  const add = useCallback(
    (input: Parameters<typeof remote.addZone>[1]) => (code ? remote.addZone(code, input) : Promise.resolve(undefined)),
    [code],
  );
  const update = useCallback(
    (zoneId: string, patch: Parameters<typeof remote.updateZone>[2]) => (code ? remote.updateZone(code, zoneId, patch) : Promise.resolve()),
    [code],
  );
  const remove = useCallback((zoneId: string) => (code ? remote.removeZone(code, zoneId) : Promise.resolve(false)), [code]);

  return { zones, loading, add, update, remove };
}

// ─── Shopping list ───────────────────────────────────────────────────────

export function useShoppingItems(code: string | undefined) {
  const { rows: items, loading } = useRealtimeRows<ShoppingItemRow, ShoppingItem>("shopping_items", code, shoppingItemFromRow);

  const add = useCallback((text: string) => (code ? remote.addShoppingItem(code, text) : Promise.resolve(undefined)), [code]);
  const setChecked = useCallback(
    (itemId: string, checked: boolean) => (code ? remote.setShoppingItemChecked(code, itemId, checked) : Promise.resolve()),
    [code],
  );
  const remove = useCallback((itemId: string) => (code ? remote.removeShoppingItem(code, itemId) : Promise.resolve()), [code]);
  const clearChecked = useCallback(() => (code ? remote.clearCheckedShoppingItems(code) : Promise.resolve()), [code]);

  return { items, loading, add, setChecked, remove, clearChecked };
}

// ─── Tasks ───────────────────────────────────────────────────────────────

export function useTasks(code: string | undefined) {
  const { rows: tasks, loading } = useRealtimeRows<TaskRow, Task>("tasks", code, taskFromRow);

  const add = useCallback((input: NewTaskInput) => (code ? remote.addTask(code, input) : Promise.resolve(undefined)), [code]);
  const update = useCallback(
    (taskId: string, patch: Partial<Task>) => (code ? remote.updateTask(code, taskId, patch) : Promise.resolve()),
    [code],
  );
  const remove = useCallback((taskId: string) => (code ? remote.removeTask(code, taskId) : Promise.resolve()), [code]);
  const toggle = useCallback((taskId: string) => (code ? remote.toggleTaskCompletion(code, taskId) : Promise.resolve()), [code]);

  return { tasks, loading, add, update, remove, toggle };
}

export function useCompletions(code: string | undefined) {
  return useRealtimeRows<TaskCompletionRow, TaskCompletion>("task_completions", code, completionFromRow).rows;
}

// ─── Rewards & redemptions ───────────────────────────────────────────────

export function useRewards(code: string | undefined) {
  const { rows: rewards, loading } = useRealtimeRows<RewardRow, Reward>("rewards", code, rewardFromRow);

  const add = useCallback(
    (input: Parameters<typeof remote.addReward>[1]) => (code ? remote.addReward(code, input) : Promise.resolve(undefined)),
    [code],
  );
  const remove = useCallback((rewardId: string) => (code ? remote.removeReward(code, rewardId) : Promise.resolve()), [code]);
  const redeem = useCallback((rewardId: string) => (code ? remote.redeemReward(code, rewardId) : Promise.resolve(null)), [code]);

  return { rewards, loading, add, remove, redeem };
}

export function useRedemptions(code: string | undefined) {
  return useRealtimeRows<RedemptionRow, Redemption>("redemptions", code, redemptionFromRow).rows;
}
