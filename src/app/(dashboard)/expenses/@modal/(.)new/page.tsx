import { AddExpensePanel } from "@/features/expenses/components/add-expense-screens";
import { getExpenseOptions } from "@/features/expenses/data/expense-options";

/** /expenses/new opened from the Expenses list: shown as a panel over the list. */
export default function AddExpenseModal() {
  return <AddExpensePanel {...getExpenseOptions()} />;
}
