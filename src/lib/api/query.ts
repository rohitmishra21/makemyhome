import { z } from "zod";
import { isValidBusinessDate } from "@/lib/dates";

/** API Design §1.3: `?page=1&limit=20`, default limit 20, maximum 100. */
export function paginationSchema(defaultLimit = 20) {
  return z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(defaultLimit),
  });
}

export type PageMeta = { page: number; limit: number; total: number; totalPages: number };

export function pageMeta(page: number, limit: number, total: number): PageMeta {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}

/** A YYYY-MM-DD business date that is a real calendar date. */
export const businessDateSchema = z
  .string()
  .refine(isValidBusinessDate, "Enter a valid date (YYYY-MM-DD)");

/** Date filters `from` and `to`, both inclusive (API Design §1.3). */
export const dateRangeSchema = z
  .object({
    from: businessDateSchema.optional(),
    to: businessDateSchema.optional(),
  })
  .refine((v) => !v.from || !v.to || v.from <= v.to, {
    message: "'From' date must be on or before 'to' date",
    path: ["to"],
  });

/** Convert URL search params to a plain object for Zod parsing. */
export function searchParamsToObject(params: URLSearchParams): Record<string, string> {
  return Object.fromEntries(params.entries());
}
