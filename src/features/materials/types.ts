/**
 * One row of GET /api/materials (API Design §8): material purchases grouped by material
 * name and unit. A material bought in two units appears as two rows.
 */
export type MaterialOverviewItem = {
  name: string;
  unit: string;
  totalQuantity: number;
  totalAmountPaise: number;
  purchaseCount: number;
};

/** One purchase in a material's history (GET /api/materials/history). */
export type MaterialPurchase = {
  id: string;
  date: string;
  brand: string | null;
  quantity: number;
  unit: string;
  amountPaise: number;
};

/**
 * GET /api/materials/history?name= (API Design §8): one material's purchases, newest
 * first, with totals per unit and per brand (brand null = not specified).
 */
export type MaterialHistory = {
  name: string;
  purchaseCount: number;
  totals: { unit: string; totalQuantity: number; totalAmountPaise: number }[];
  brands: { brand: string | null; totalQuantity: number; totalAmountPaise: number }[];
  purchases: MaterialPurchase[];
};
