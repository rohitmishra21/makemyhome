import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ExpenseDetailsPage,
  ExpenseDetailsSkeleton,
} from "@/features/expenses/components/expense-details-screens";
import { getSampleExpenseDetails } from "@/features/expenses/data/sample-expense-details";
import { getExpenseOptions } from "@/features/expenses/data/expense-options";

export const metadata: Metadata = {
  title: "Expense details",
};

type Params = Promise<{ id: string }>;

/**
 * /expenses/[id] opened directly (refresh, shared link): a normal page.
 * Sample data until GET /api/expenses/:id. Params are read inside <Suspense>.
 */
export default function ExpenseDetailsRoute({ params }: { params: Params }) {
  return (
    <Suspense fallback={<ExpenseDetailsSkeleton />}>
      <Details params={params} />
    </Suspense>
  );
}

async function Details({ params }: { params: Params }) {
  const { id } = await params;
  const expense = getSampleExpenseDetails(id);
  if (!expense) notFound();
  return <ExpenseDetailsPage expense={expense} familyMembers={getExpenseOptions().familyMembers} />;
}
