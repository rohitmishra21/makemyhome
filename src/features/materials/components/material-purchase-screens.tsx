"use client";

import { useCallback, useId } from "react";
import { useRouter } from "next/navigation";
import { SidePanel } from "@/components/shared/side-panel";
import {
  MaterialPurchaseForm,
  type MaterialPurchaseFormProps,
} from "@/features/materials/components/material-purchase-form";

type Props = Pick<MaterialPurchaseFormProps, "options" | "mode" | "prefill"> & {
  /** Where the full page goes when closed (default: Materials). */
  closeHref?: string;
};

/** Opened from Materials, a material's history or Expense Details: a panel (full screen on phones). */
export function MaterialPurchasePanel(props: Omit<Props, "closeHref">) {
  const router = useRouter();
  const titleId = useId();
  const close = useCallback(() => router.back(), [router]);
  return (
    <SidePanel titleId={titleId} onClose={close}>
      <MaterialPurchaseForm {...props} variant="panel" titleId={titleId} onClose={close} />
    </SidePanel>
  );
}

/** Opened directly (Dashboard "+ Material", refresh, shared link): a normal page. */
export function MaterialPurchasePage({ closeHref = "/materials", ...props }: Props) {
  const router = useRouter();
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="mx-auto w-full max-w-3xl sm:px-10 sm:py-6 lg:px-8 lg:py-8">
      <div className="bg-surface-container-lowest shadow-sm sm:rounded-[2rem]">
        <MaterialPurchaseForm {...props} variant="page" titleId={titleId} onClose={() => router.push(closeHref)} />
      </div>
    </section>
  );
}
