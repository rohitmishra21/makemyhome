import { Suspense } from "react";
import type { Metadata } from "next";
import { AddExpensePage } from "@/features/expenses/components/add-expense-screens";
import { getExpenseOptions } from "@/features/expenses/data/expense-options";
import { getRepeatPrefill } from "@/features/expenses/data/expense-form-data";

export const metadata: Metadata = {
  title: "Add expense",
};

type SearchParams = Promise<{ repeat?: string | string[] }>;

/**
 * /expenses/new opened directly (Dashboard quick action, refresh): a normal page.
 * `?repeat=<id>` starts from a copy of that expense (User Guide: Repeat previous entry).
 */
export default function NewExpensePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <Form searchParams={searchParams} />
    </Suspense>
  );
}

async function Form({ searchParams }: { searchParams: SearchParams }) {
  const { repeat } = await searchParams;
  const key = typeof repeat === "string" ? repeat : "new";
  return <AddExpensePage key={key} {...getExpenseOptions()} prefill={getRepeatPrefill(repeat)} />;
}
