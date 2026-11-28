import type { MaterialHistory, MaterialPurchase } from "@/features/materials/types";
import { sampleMaterials } from "@/features/materials/data/sample-materials";
import { summarizeHistory } from "@/features/materials/lib/material-history";

/**
 * UI-phase placeholder for GET /api/materials/history?name=. Replace with the RTK Query
 * call in the backend phase. Every material in the overview has a history whose totals
 * match its overview card. Cement follows docs/stitch-prompts.md (screen 11).
 */
const p = (
  id: string,
  date: string,
  brand: string | null,
  quantity: number,
  rupees: number,
  unit = "Bags",
): MaterialPurchase => ({ id, date, brand, quantity, unit, amountPaise: rupees * 100 });

const cement: MaterialPurchase[] = [
  p("c18", "2026-11-20", null, 10, 4000),
  p("c17", "2026-11-18", "Mycem", 4, 1600),
  p("c16", "2026-11-17", "UltraTech", 2, 800),
  p("c15", "2026-11-14", null, 3, 1200),
  p("c14", "2026-11-12", "UltraTech", 40, 16000),
  p("c13", "2026-11-09", null, 3, 1200),
  p("c12", "2026-11-05", "Mycem", 50, 19500),
  p("c11", "2026-11-02", null, 3, 1200),
  p("c10", "2026-10-30", null, 3, 1200),
  p("c9", "2026-10-28", "UltraTech", 50, 20500),
  p("c8", "2026-10-25", "Mycem", 30, 11700),
  p("c7", "2026-10-22", null, 2, 800),
  p("c6", "2026-10-20", "UltraTech", 20, 8200),
  p("c5", "2026-10-18", null, 2, 800),
  p("c4", "2026-10-15", "Mycem", 16, 6200),
  p("c3", "2026-10-12", null, 2, 800),
  p("c2", "2026-10-10", "UltraTech", 8, 3500),
  p("c1", "2026-10-08", null, 2, 800),
];

const BRAND: Record<string, string | null> = {
  "Bricks / Eent": null,
  "Steel / Loha": "Tata Tiscon",
  Gitti: null,
  "Sand / Ret": null,
  Pipes: "Astral",
  Paint: "Asian Paints",
};

/** Splits an overview card into `count` purchases, four days apart, that add up exactly. */
function splitPurchases(name: string): MaterialPurchase[] {
  const m = sampleMaterials.find((x) => x.name === name);
  if (!m) return [];
  const n = m.purchaseCount;
  const baseQty = Math.floor(m.totalQuantity / n);
  const basePaise = Math.floor(m.totalAmountPaise / n / 100) * 100;
  const start = Date.UTC(2026, 10, 18);

  return Array.from({ length: n }, (_, i) => {
    const date = new Date(start - i * 4 * 86_400_000).toISOString().slice(0, 10);
    const last = i === n - 1;
    return {
      id: `${name.toLowerCase().replace(/[^a-z]+/g, "-")}-${n - i}`,
      date,
      brand: BRAND[name] ?? null,
      quantity: last ? m.totalQuantity - baseQty * (n - 1) : baseQty,
      unit: m.unit,
      amountPaise: last ? m.totalAmountPaise - basePaise * (n - 1) : basePaise,
    };
  });
}

/** null when no purchases of that material exist. */
export function getSampleMaterialHistory(name: string): MaterialHistory | null {
  const purchases = name === "Cement" ? cement : splitPurchases(name);
  return purchases.length > 0 ? summarizeHistory(name, purchases) : null;
}
