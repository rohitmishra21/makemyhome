"use client";

import { useCallback, useId } from "react";
import { useRouter } from "next/navigation";
import { SidePanel } from "@/features/expenses/components/side-panel";
import { ExpenseDetails } from "@/features/expenses/components/expense-details";
import type { ExpenseDetails as Expense } from "@/features/expenses/types";
import type { FamilyMember } from "@/features/project/data/sample-project";

type Props = { expense: Expense; familyMembers: FamilyMember[] };

/** Opened from the Expenses list: a panel over the list (full screen on phones). */
export function ExpenseDetailsPanel(props: Props) {
  const router = useRouter();
  const titleId = useId();
  const close = useCallback(() => router.back(), [router]);

  return (
    <SidePanel titleId={titleId} onClose={close}>
      <ExpenseDetails {...props} variant="panel" titleId={titleId} onClose={close} onDeleted={close} />
    </SidePanel>
  );
}

/** Opened directly (refresh, shared link, timeline): a normal page. */
export function ExpenseDetailsPage(props: Props) {
  const router = useRouter();
  const titleId = useId();
  const toList = () => router.push("/expenses");

  return (
    <section aria-labelledby={titleId} className="mx-auto w-full max-w-3xl sm:px-10 sm:py-6 lg:px-8 lg:py-8">
      <div className="bg-surface-container-lowest shadow-sm sm:rounded-[2rem]">
        <ExpenseDetails {...props} variant="page" titleId={titleId} onClose={toList} onDeleted={toList} />
      </div>
    </section>
  );
}

/** Placeholder while the expense loads. */
export function ExpenseDetailsSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-3xl animate-pulse space-y-4 px-5 py-6 sm:px-10"
      aria-busy="true"
      aria-label="Loading expense"
    >
      <div className="h-56 rounded-[2rem] bg-surface-container-low" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-24 rounded-[1.25rem] bg-surface-container-low" />
        <div className="h-24 rounded-[1.25rem] bg-surface-container-low" />
      </div>
      <div className="h-32 rounded-[1.25rem] bg-surface-container-low" />
    </div>
  );
}
