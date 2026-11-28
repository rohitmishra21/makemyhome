import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AddExpensePage } from "@/features/expenses/components/add-expense-screens";
import { getExpenseOptions } from "@/features/expenses/data/expense-options";
import { getEditPrefill } from "@/features/expenses/data/expense-form-data";
import { MaterialPurchasePage } from "@/features/materials/components/material-purchase-screens";
import { getMaterialPrefill, getMaterialPurchaseOptions } from "@/features/materials/data/material-purchase-options";

export const metadata: Metadata = {
  title: "Edit expense",
};

type Params = Promise<{ id: string }>;

/** /expenses/[id]/edit opened directly: the expense form as a page, filled in. */
export default function EditExpensePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={null}>
      <Form params={params} />
    </Suspense>
  );
}

async function Form({ params }: { params: Params }) {
  const { id } = await params;
  // A material purchase is edited in the material purchase form.
  const material = getMaterialPrefill(id, "edit");
  if (material) {
    return (
      <MaterialPurchasePage
        key={id}
        options={getMaterialPurchaseOptions()}
        mode="edit"
        prefill={material}
        closeHref={`/expenses/${id}`}
      />
    );
  }
  const prefill = getEditPrefill(id);
  if (!prefill) notFound();
  return (
    <AddExpensePage
      key={id}
      {...getExpenseOptions()}
      mode="edit"
      prefill={prefill}
      closeHref={`/expenses/${id}`}
    />
  );
}
