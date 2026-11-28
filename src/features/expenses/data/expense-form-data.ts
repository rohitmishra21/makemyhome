import { getSampleExpenseDetails } from "@/features/expenses/data/sample-expense-details";
import { toQuickExpenseFormValues } from "@/features/expenses/schemas/quick-expense.schema";

/**
 * Starting values for the expense form when repeating or editing a quick expense.
 * Material purchases use the material purchase form (not built yet), so they return null.
 * Sample data until GET /api/expenses/:id.
 */
export function getRepeatPrefill(repeat: string | string[] | undefined) {
  const id = Array.isArray(repeat) ? repeat[0] : repeat;
  const expense = id ? getSampleExpenseDetails(id) : null;
  return expense?.type === "quick" ? toQuickExpenseFormValues(expense, "repeat") : undefined;
}

export function getEditPrefill(id: string) {
  const expense = getSampleExpenseDetails(id);
  return expense?.type === "quick" ? toQuickExpenseFormValues(expense, "edit") : null;
}
