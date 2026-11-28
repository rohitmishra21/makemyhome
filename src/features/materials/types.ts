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
