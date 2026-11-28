import { z } from "zod";
import { PAYMENT_METHODS, TEXT_LIMITS, type PaymentMethod } from "@/lib/constants";
import { isValidBusinessDate } from "@/lib/dates";
import { paiseToRupees, rupeesToPaise } from "@/lib/money";
import type { ExpenseDetails } from "@/features/expenses/types";

const AMOUNT_REGEX = /^\d+(\.\d{1,2})?$/;

/** "25,000" / "2500.50" → rupees as a number; null if not a valid amount. */
export function parseRupees(input: string): number | null {
  const cleaned = input.replace(/[,\s₹]/g, "");
  if (!AMOUNT_REGEX.test(cleaned)) return null;
  return Number(cleaned);
}

/**
 * Quick Expense Entry form — PRD §6 A, API Design §8 rules.
 * Values stay as strings while editing; `toCreateExpensePayload` converts to the API body.
 */
export const quickExpenseFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Enter a title for this expense")
    .max(TEXT_LIMITS.name, `Title can be up to ${TEXT_LIMITS.name} characters`),
  amount: z
    .string()
    .refine((v) => parseRupees(v) !== null, "Enter an amount like 2500 or 2500.50")
    .refine((v) => (parseRupees(v) ?? 0) > 0, "Amount must be more than ₹0"),
  date: z.string().refine(isValidBusinessDate, "Choose the date"),
  category: z.string().min(1, "Choose a category"),
  paymentMethod: z
    .string()
    .refine((v) => (PAYMENT_METHODS as readonly string[]).includes(v), "Choose how it was paid"),
  paidByMemberId: z.string().min(1, "Choose who paid"),
  requestedByMemberId: z.string(),
  description: z
    .string()
    .trim()
    .min(1, "Enter the reason for this expense")
    .max(TEXT_LIMITS.long, `Description can be up to ${TEXT_LIMITS.long} characters`),
});

export type QuickExpenseFormValues = z.infer<typeof quickExpenseFormSchema>;

export const EMPTY_QUICK_EXPENSE: QuickExpenseFormValues = {
  title: "",
  amount: "",
  date: "",
  category: "",
  paymentMethod: "",
  paidByMemberId: "",
  requestedByMemberId: "",
  description: "",
};

/** Body for POST /api/expenses (type "quick"). Money is sent as whole paise. */
export function toCreateExpensePayload(values: QuickExpenseFormValues, fileIds: string[] = []) {
  return {
    type: "quick" as const,
    title: values.title.trim(),
    description: values.description.trim(),
    category: values.category,
    date: values.date,
    amountPaise: rupeesToPaise(parseRupees(values.amount)!),
    paymentMethod: values.paymentMethod as PaymentMethod,
    paidByMemberId: values.paidByMemberId,
    requestedByMemberId: values.requestedByMemberId || null,
    fileIds,
  };
}

/**
 * Form values from a saved quick expense. "edit" keeps every field; "repeat" copies it
 * for a new entry, leaving the date to default to today (User Guide: Repeat previous entry).
 */
export function toQuickExpenseFormValues(
  expense: ExpenseDetails,
  purpose: "edit" | "repeat",
): Partial<QuickExpenseFormValues> {
  return {
    title: expense.title,
    description: expense.description ?? "",
    category: expense.category,
    amount: String(paiseToRupees(expense.amountPaise)),
    paymentMethod: expense.paymentMethod,
    paidByMemberId: expense.paidBy.id,
    requestedByMemberId: expense.requestedBy?.id ?? "",
    ...(purpose === "edit" ? { date: expense.date } : {}),
  };
}
