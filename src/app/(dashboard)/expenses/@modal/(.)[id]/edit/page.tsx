import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AddExpensePanel } from "@/features/expenses/components/add-expense-screens";
import { getExpenseOptions } from "@/features/expenses/data/expense-options";
import { getEditPrefill } from "@/features/expenses/data/expense-form-data";
import { MaterialPurchasePanel } from "@/features/materials/components/material-purchase-screens";
import { getMaterialPrefill, getMaterialPurchaseOptions } from "@/features/materials/data/material-purchase-options";

type Params = Promise<{ id: string }>;

/** Edit opened from Expense Details: the filled-in form as a panel over the list. */
export default function EditExpenseModal({ params }: { params: Params }) {
  return (
    <Suspense fallback={null}>
      <Panel params={params} />
    </Suspense>
  );
}

async function Panel({ params }: { params: Params }) {
  const { id } = await params;
  // A material purchase is edited in the material purchase form.
  const material = getMaterialPrefill(id, "edit");
  if (material) {
    return <MaterialPurchasePanel key={id} options={getMaterialPurchaseOptions()} mode="edit" prefill={material} />;
  }
  const prefill = getEditPrefill(id);
  if (!prefill) notFound();
  return <AddExpensePanel key={id} {...getExpenseOptions()} mode="edit" prefill={prefill} />;
}
