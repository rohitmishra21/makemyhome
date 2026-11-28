import { Suspense } from "react";
import { MaterialPurchasePanel } from "@/features/materials/components/material-purchase-screens";
import { getMaterialPrefill, getMaterialPurchaseOptions } from "@/features/materials/data/material-purchase-options";

type SearchParams = Promise<{ repeat?: string | string[] }>;

/** /materials/new opened from Materials or a history page: a panel over the page. */
export default function AddMaterialPurchaseModal({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <Panel searchParams={searchParams} />
    </Suspense>
  );
}

async function Panel({ searchParams }: { searchParams: SearchParams }) {
  const { repeat } = await searchParams;
  const id = typeof repeat === "string" ? repeat : undefined;
  // A new key per source, so a hidden (still mounted) form never keeps copied values.
  return (
    <MaterialPurchasePanel
      key={id ?? "new"}
      options={getMaterialPurchaseOptions()}
      prefill={getMaterialPrefill(id, "repeat") ?? undefined}
    />
  );
}
