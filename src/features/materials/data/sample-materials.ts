import type { MaterialOverviewItem } from "@/features/materials/types";

/**
 * UI-phase placeholder for GET /api/materials. Replace with the RTK Query call in the
 * backend phase. Figures from docs/stitch-prompts.md (Materials Overview).
 */
export const sampleMaterials: MaterialOverviewItem[] = [
  { name: "Cement", unit: "Bags", totalQuantity: 250, totalAmountPaise: 10000000, purchaseCount: 18 },
  { name: "Bricks / Eent", unit: "Pieces", totalQuantity: 15000, totalAmountPaise: 12000000, purchaseCount: 12 },
  { name: "Steel / Loha", unit: "KG", totalQuantity: 1200, totalAmountPaise: 8500000, purchaseCount: 7 },
  { name: "Gitti", unit: "Trucks", totalQuantity: 12, totalAmountPaise: 7200000, purchaseCount: 6 },
  { name: "Sand / Ret", unit: "Trucks", totalQuantity: 8, totalAmountPaise: 4800000, purchaseCount: 5 },
  { name: "Pipes", unit: "Pieces", totalQuantity: 40, totalAmountPaise: 1420000, purchaseCount: 1 },
  { name: "Paint", unit: "Litres", totalQuantity: 20, totalAmountPaise: 900000, purchaseCount: 1 },
];
