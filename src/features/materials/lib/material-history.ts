import type { MaterialHistory, MaterialPurchase } from "@/features/materials/types";

/**
 * Builds the history response the way the server does (DB Design §5 "Material history"):
 * purchases newest first, totals per unit, totals per brand (biggest spend first).
 */
export function summarizeHistory(name: string, purchases: MaterialPurchase[]): MaterialHistory {
  const sorted = [...purchases].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const units = new Map<string, { totalQuantity: number; totalAmountPaise: number }>();
  const brands = new Map<string | null, { totalQuantity: number; totalAmountPaise: number }>();

  for (const p of sorted) {
    const u = units.get(p.unit) ?? { totalQuantity: 0, totalAmountPaise: 0 };
    u.totalQuantity += p.quantity;
    u.totalAmountPaise += p.amountPaise;
    units.set(p.unit, u);

    const key = p.brand?.trim() || null;
    const b = brands.get(key) ?? { totalQuantity: 0, totalAmountPaise: 0 };
    b.totalQuantity += p.quantity;
    b.totalAmountPaise += p.amountPaise;
    brands.set(key, b);
  }

  return {
    name,
    purchaseCount: sorted.length,
    totals: [...units].map(([unit, t]) => ({ unit, ...t })),
    brands: [...brands]
      .map(([brand, t]) => ({ brand, ...t }))
      .sort((a, b) => b.totalAmountPaise - a.totalAmountPaise),
    purchases: sorted,
  };
}

/** null brand → "Not specified" (User Guide wording). */
export function brandLabel(brand: string | null): string {
  return brand ?? "Not specified";
}

/** Price per unit in paise, rounded; 0 when the quantity is 0. */
export function unitRatePaise(amountPaise: number, quantity: number): number {
  return quantity > 0 ? Math.round(amountPaise / quantity) : 0;
}
