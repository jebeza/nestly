import {
  ChefHat,
  Bath,
  Sofa,
  Trees,
  BedDouble,
  ShoppingCart,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { Zone } from "./types";

export const ZONE_ICONS: Record<string, LucideIcon> = {
  "chef-hat": ChefHat,
  bath: Bath,
  sofa: Sofa,
  trees: Trees,
  "bed-double": BedDouble,
  "shopping-cart": ShoppingCart,
  sparkles: Sparkles,
};

export const ZONE_ICON_KEYS = Object.keys(ZONE_ICONS);

export function zoneIcon(key: string): LucideIcon {
  return ZONE_ICONS[key] ?? Sparkles;
}

// Derived from the app's own brand palette (--primary, --accent, --chart-*)
// instead of an unrelated rainbow, so zone/member accents feel like part of
// the same system as the landing and onboarding screens.
export const ZONE_COLORS = ["#6a6fc8", "#f0a07a", "#4a4e9a", "#c97b98", "#5fa88f", "#a8abdf"];

export const DEFAULT_ZONES: Array<Pick<Zone, "name" | "icon" | "color">> = [
  { name: "Cocina", icon: "chef-hat", color: "#6a6fc8" },
  { name: "Baño", icon: "bath", color: "#f0a07a" },
  { name: "Salón", icon: "sofa", color: "#4a4e9a" },
  { name: "Exterior", icon: "trees", color: "#5fa88f" },
  { name: "Habitaciones", icon: "bed-double", color: "#c97b98" },
  { name: "Compra", icon: "shopping-cart", color: "#a8abdf" },
];

export const MEMBER_COLORS = ["#6a6fc8", "#e85d4a", "#4a4e9a", "#f0a07a", "#5fa88f", "#c97b98"];

export function colorForIndex(index: number, palette: string[]): string {
  return palette[index % palette.length];
}
