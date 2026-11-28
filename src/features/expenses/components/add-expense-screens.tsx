"use client";

import { useEffect, useId } from "react";
import { useRouter } from "next/navigation";
import { AddExpenseForm } from "@/features/expenses/components/add-expense-form";
import type { FamilyMember } from "@/features/project/data/sample-project";

type Props = { categories: string[]; familyMembers: FamilyMember[] };

/**
 * Opened from the Expenses list: a panel over the list on desktop, a full-screen
 * sheet on phones. Closing goes back, so the browser Back button closes it too.
 */
export function AddExpensePanel(props: Props) {
  const router = useRouter();
  const titleId = useId();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && router.back();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [router]);

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close"
        onClick={() => router.back()}
        className="absolute inset-0 hidden bg-inverse-surface/30 backdrop-blur-[2px] sm:block"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex h-dvh w-full flex-col bg-surface-container-lowest shadow-2xl sm:max-w-xl lg:max-w-2xl"
      >
        <AddExpenseForm {...props} variant="panel" titleId={titleId} onClose={() => router.back()} />
      </div>
    </div>
  );
}

/** Opened directly (link from the Dashboard, refresh, shared URL): a normal page. */
export function AddExpensePage(props: Props) {
  const router = useRouter();
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="mx-auto w-full max-w-3xl sm:px-10 sm:py-6 lg:px-8 lg:py-8">
      <div className="bg-surface-container-lowest shadow-sm sm:rounded-[2rem]">
        <AddExpenseForm
          {...props}
          variant="page"
          titleId={titleId}
          onClose={() => router.push("/expenses")}
        />
      </div>
    </section>
  );
}
