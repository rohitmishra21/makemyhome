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
 * Each material's share of the total, as whole percents that add up to exactly 100
 * (largest remainder). The biggest `top` materials are named; the rest become "Others".
 */
export function spendShares(items: MaterialOverviewItem[], top = 4): SpendShare[] {
  const total = totalSpentPaise(items);
  if (total === 0) return [];
  const sorted = sortBySpend(items);
  const groups = sorted.slice(0, top).map((m) => ({ label: m.name, paise: m.totalAmountPaise }));
  const rest = totalSpentPaise(sorted.slice(top));
  if (rest > 0) groups.push({ label: "Others", paise: rest });

  const exact = groups.map((g) => (g.paise / total) * 100);
  const shares = exact.map(Math.floor);
  let missing = 100 - shares.reduce((a, b) => a + b, 0);
  const byRemainder = exact
    .map((v, i) => ({ i, r: v - Math.floor(v) }))
    .sort((a, b) => b.r - a.r);
  for (const { i } of byRemainder) {
    if (missing-- <= 0) break;
    shares[i] += 1;
  }
  return groups.map((g, i) => ({ label: g.label, percent: shares[i] }));
}

/** Average price per unit in paise (rounded), e.g. Cement ₹1,00,000 / 250 Bags → ₹400. */
export function averageRatePaise(item: MaterialOverviewItem): number {
  return item.totalQuantity > 0 ? Math.round(item.totalAmountPaise / item.totalQuantity) : 0;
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
