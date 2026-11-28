import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ExpenseDetailsPanel } from "@/features/expenses/components/expense-details-screens";
import { getSampleExpenseDetails } from "@/features/expenses/data/sample-expense-details";
import { getExpenseOptions } from "@/features/expenses/data/expense-options";

type Params = Promise<{ id: string }>;

/** /expenses/[id] opened from the Expenses list: shown as a panel over the list. */
export default function ExpenseDetailsModal({ params }: { params: Params }) {
  return (
    <Suspense fallback={null}>
      <Panel params={params} />
    </Suspense>
  );
}

async function Panel({ params }: { params: Params }) {
  const { id } = await params;
  const expense = getSampleExpenseDetails(id);
  if (!expense) notFound();
  return <ExpenseDetailsPanel expense={expense} familyMembers={getExpenseOptions().familyMembers} />;
}
