import { Suspense } from "react";
import { AddExpensePanel } from "@/features/expenses/components/add-expense-screens";
import { getExpenseOptions } from "@/features/expenses/data/expense-options";
import { getRepeatPrefill } from "@/features/expenses/data/expense-form-data";

type SearchParams = Promise<{ repeat?: string | string[] }>;

/** /expenses/new opened from the Expenses list or Expense Details: a panel over the list. */
export default function AddExpenseModal({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <Panel searchParams={searchParams} />
    </Suspense>
  );
}

async function Panel({ searchParams }: { searchParams: SearchParams }) {
  const { repeat } = await searchParams;
  // A new key per source, so a hidden (still mounted) form never keeps copied values.
  const key = typeof repeat === "string" ? repeat : "new";
  return <AddExpensePanel key={key} {...getExpenseOptions()} prefill={getRepeatPrefill(repeat)} />;
}
