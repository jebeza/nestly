export interface House {
  id: string;
  name: string;
  createdAt: number;
  /** True when this device joined via invite instead of creating the house. */
  joinedAsGuest?: boolean;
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
  assigneeId?: string;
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
