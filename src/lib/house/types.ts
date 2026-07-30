export interface House {
  id: string;
  name: string;
  createdAt: number;
}

export interface Member {
  id: string;
  name: string;
  createdAt: number;
}

export interface Zone {
  id: string;
  name: string;
  /** Key into the ZONE_ICONS lookup — components can't be stored in JSON. */
  icon: string;
  color: string;
  createdAt: number;
}

export type TaskFrequency = "once" | "daily" | "weekly" | "monthly" | "custom";

export interface Task {
  id: string;
  zoneId: string;
  text: string;
  frequency: TaskFrequency;
  /** Only meaningful when frequency is "custom" — repeat every N days. */
  intervalDays?: number;
  points: number;
  /** Rotation pool, in turn order. One entry = fixed assignee; empty = unassigned. */
  assigneeIds: string[];
  /** Index into assigneeIds for whose turn it currently is. */
  rotationIndex: number;
  /** How many completions each person does before the turn passes on. Default 1 (alternates every time). */
  rotationEvery: number;
  /** Completions logged so far within the current person's turn; resets to 0 when the turn passes on. */
  rotationProgress: number;
  /** Next (or only, for "once") scheduled date, ISO yyyy-MM-dd. */
  dueDate: string;
  /** "once" tasks track completion directly; recurring tasks use dueDate. */
  done?: boolean;
  createdAt: number;
}

export interface TaskCompletion {
  id: string;
  taskId: string;
  zoneId: string;
  memberId?: string;
  points: number;
  completedAt: number;
}

export interface ShoppingItem {
  id: string;
  text: string;
  checked: boolean;
  addedBy?: string;
  checkedBy?: string;
  createdAt: number;
  checkedAt?: number;
}

export interface Reward {
  id: string;
  icon: string;
  title: string;
  cost: number;
  createdAt: number;
}

export interface Redemption {
  id: string;
  rewardId: string;
  rewardTitle: string;
  rewardIcon: string;
  memberId: string;
  memberName: string;
  cost: number;
  redeemedAt: number;
}
