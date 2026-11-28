"use client";

import { useCallback, useId } from "react";
import { useRouter } from "next/navigation";
import { SidePanel } from "@/features/expenses/components/side-panel";
import {
  AddExpenseForm,
  type AddExpenseFormProps,
} from "@/features/expenses/components/add-expense-form";

type Props = Pick<AddExpenseFormProps, "categories" | "familyMembers" | "mode" | "prefill"> & {
  /** Where the full page goes when closed (default: the Expenses list). */
  closeHref?: string;
};

/**
 * Opened from the Expenses list or an expense's details: a panel over the list on
 * desktop, a full-screen sheet on phones. Closing goes back, so the browser Back
 * button closes it too.
 */
export function AddExpensePanel(props: Omit<Props, "closeHref">) {
  const router = useRouter();
  const titleId = useId();
  const close = useCallback(() => router.back(), [router]);

  return (
    <SidePanel titleId={titleId} onClose={close}>
      <AddExpenseForm {...props} variant="panel" titleId={titleId} onClose={close} />
    </SidePanel>
  );
}

/** Opened directly (link from the Dashboard, refresh, shared URL): a normal page. */
export function AddExpensePage({ closeHref = "/expenses", ...props }: Props) {
  const router = useRouter();
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="mx-auto w-full max-w-3xl sm:px-10 sm:py-6 lg:px-8 lg:py-8">
      <div className="bg-surface-container-lowest shadow-sm sm:rounded-[2rem]">
        <AddExpenseForm
          {...props}
          variant="page"
          titleId={titleId}
          onClose={() => router.push(closeHref)}
        />
      </div>
    </section>
  );
}
