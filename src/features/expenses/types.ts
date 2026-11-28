import type { ExpenseType, PaymentMethod, TransportMode } from "@/lib/constants";

/** One row of GET /api/expenses (API Design §8). Money in paise, dates YYYY-MM-DD. */
export type ExpenseListItem = {
  id: string;
  type: ExpenseType;
  title: string;
  description?: string | null;
  category: string;
  date: string;
  amountPaise: number;
  paymentMethod: PaymentMethod;
  paidBy: { id: string; name: string };
  material?: {
    name: string;
    quantity: number;
    unit: string;
    brand?: string | null;
    transportMode: TransportMode;
  } | null;
  /** Receipts/bills attached. */
  fileCount: number;
};

/** A file attached to a record, with a short-lived view link (API Design §13). */
export type AttachedFile = {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  viewUrl: string;
};

/**
 * GET /api/expenses/:id (API Design §8): one expense with payer/requester names and
 * its files. Material purchases also carry the material amount and transport split.
 */
export type ExpenseDetails = Omit<ExpenseListItem, "material" | "fileCount"> & {
  requestedBy: { id: string; name: string } | null;
  material: {
    name: string;
    quantity: number;
    unit: string;
    brand?: string | null;
    materialAmountPaise: number;
    transportMode: TransportMode;
    transportAmountPaise: number;
  } | null;
  files: AttachedFile[];
  createdAt: string;
};

export type DateRangePreset = "all" | "this_month" | "last_month" | "last_30_days";

/** Filter state — the same fields as the API query (API Design §8: type, category, paidBy, from/to, search). */
export type ExpenseFilters = {
  type: "all" | ExpenseType;
  category: string; // "" = all
  paidBy: string; // "" = everyone
  range: DateRangePreset;
  search: string;
};

export const EMPTY_FILTERS: ExpenseFilters = {
  type: "all",
  category: "",
  paidBy: "",
  range: "all",
  search: "",
};
