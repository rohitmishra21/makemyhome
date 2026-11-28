import {
  BrickWall,
  Cylinder,
  Grid2x2,
  Layers,
  Mountain,
  Package,
  PaintRoller,
  Shovel,
  type LucideIcon,
} from "lucide-react";
import type { MaterialOverviewItem } from "@/features/materials/types";

/** Highest total spent first; ties by name. */
export function sortBySpend(items: MaterialOverviewItem[]): MaterialOverviewItem[] {
  return [...items].sort(
    (a, b) => b.totalAmountPaise - a.totalAmountPaise || a.name.localeCompare(b.name),
  );
}

/** Case-insensitive match on the material name or unit ("ret", "trucks"). */
export function filterMaterials(items: MaterialOverviewItem[], search: string): MaterialOverviewItem[] {
  const q = search.trim().toLowerCase();
  if (!q) return items;
  return items.filter((m) => m.name.toLowerCase().includes(q) || m.unit.toLowerCase().includes(q));
}

export function totalSpentPaise(items: MaterialOverviewItem[]): number {
  return items.reduce((sum, m) => sum + m.totalAmountPaise, 0);
}

export type SpendShare = { label: string; percent: number };

/**
 * Whole percents of the total that add up to exactly 100 (largest remainder), so a share
 * bar never shows 99% or 101%. Empty when the total is 0.
 */
export function wholePercents(values: number[]): number[] {
  const total = values.reduce((a, b) => a + b, 0);
  if (total <= 0) return values.map(() => 0);
  const exact = values.map((v) => (v / total) * 100);
  const shares = exact.map(Math.floor);
  let missing = 100 - shares.reduce((a, b) => a + b, 0);
  const byRemainder = exact
    .map((v, i) => ({ i, r: v - Math.floor(v) }))
    .sort((a, b) => b.r - a.r);
  for (const { i } of byRemainder) {
    if (missing-- <= 0) break;
    shares[i] += 1;
  }
  return shares;
}

/**
 * Each material's share of the total spend. The biggest `top` materials are named; the
 * rest become "Others".
 */
export function spendShares(items: MaterialOverviewItem[], top = 4): SpendShare[] {
  if (totalSpentPaise(items) === 0) return [];
  const sorted = sortBySpend(items);
  const groups = sorted.slice(0, top).map((m) => ({ label: m.name, paise: m.totalAmountPaise }));
  const rest = totalSpentPaise(sorted.slice(top));
  if (rest > 0) groups.push({ label: "Others", paise: rest });

  const percents = wholePercents(groups.map((g) => g.paise));
  return groups.map((g, i) => ({ label: g.label, percent: percents[i] }));
}

/** Colours for share bars and their legends, in order. */
export const SHARE_COLORS = [
  "bg-primary",
  "bg-primary-container",
  "bg-secondary",
  "bg-tertiary",
  "bg-outline-variant",
];

/** Average price per unit in paise (rounded), e.g. Cement ₹1,00,000 / 250 Bags → ₹400. */
export function averageRatePaise(item: MaterialOverviewItem): number {
  return item.totalQuantity > 0 ? Math.round(item.totalAmountPaise / item.totalQuantity) : 0;
}

/** Singular unit for "per Bag" ("Bags" → "Bag", "Pieces" → "Piece"); KG, Sq Ft stay as they are. */
export function perUnitLabel(unit: string): string {
  if (/[^s]s$/i.test(unit)) return unit.slice(0, -1);
  return unit;
}

/** Purchase history page for one material (mirrors GET /api/materials/history?name=). */
export function materialHistoryHref(name: string): string {
  return `/materials/history?name=${encodeURIComponent(name)}`;
}

const MATERIAL_ICON: Record<string, LucideIcon> = {
  Cement: Package,
  "Sand / Ret": Shovel,
  Gitti: Mountain,
  "Steel / Loha": Layers,
  "Bricks / Eent": BrickWall,
  Tiles: Grid2x2,
  Pipes: Cylinder,
  Paint: PaintRoller,
};

/** Predefined materials have their own icon; custom ones share a box. */
export function materialIcon(name: string): LucideIcon {
  return MATERIAL_ICON[name] ?? Package;
}
