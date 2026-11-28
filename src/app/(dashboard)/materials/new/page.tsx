import { Suspense } from "react";
import type { Metadata } from "next";
import { MaterialPurchasePage } from "@/features/materials/components/material-purchase-screens";
import { getMaterialPrefill, getMaterialPurchaseOptions } from "@/features/materials/data/material-purchase-options";

export const metadata: Metadata = {
  title: "Add material purchase",
};

type SearchParams = Promise<{ repeat?: string | string[] }>;

/**
 * /materials/new opened directly (Dashboard "+ Material", Expense Details "Repeat").
 * `?repeat=<id>` starts from a copy of that purchase (User Guide: Repeat previous entry).
 */
export default function NewMaterialPurchasePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <Form searchParams={searchParams} />
    </Suspense>
  );
}

async function Form({ searchParams }: { searchParams: SearchParams }) {
  const { repeat } = await searchParams;
  const id = typeof repeat === "string" ? repeat : undefined;
  return (
    <MaterialPurchasePage
      key={id ?? "new"}
      options={getMaterialPurchaseOptions()}
      prefill={getMaterialPrefill(id, "repeat") ?? undefined}
    />
  );
}
