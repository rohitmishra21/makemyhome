import type { Metadata } from "next";
import { AddExpensePage } from "@/features/expenses/components/add-expense-screens";
import { getExpenseOptions } from "@/features/expenses/data/expense-options";

export const metadata: Metadata = {
  title: "Add expense",
};

/** /expenses/new opened directly (Dashboard quick action, refresh): a normal page. */
export default function NewExpensePage() {
  return <AddExpensePage {...getExpenseOptions()} />;
}
