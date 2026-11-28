import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Plus } from "lucide-react";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import { formatINR } from "@/lib/money";
import { ExpensesView } from "@/features/expenses/components/expenses-view";
import { sampleExpenses } from "@/features/expenses/data/sample-expenses";
import { sampleDashboard } from "@/features/dashboard/data/sample-dashboard";
import { sampleProject } from "@/features/project/data/sample-project";

export const metadata: Metadata = {
  title: "Expenses",
};

/**
 * Expenses (PRD §6, User Guide: Expenses and Material Purchases).
 * Design source: Stitch "Expenses | MakeMyHome". Sample data until GET /api/expenses.
 */
export default function ExpensesPage() {
  const { totalInvestedPaise, expenseCount } = sampleDashboard.finance;
  const categories = [...EXPENSE_CATEGORIES, ...sampleProject.customExpenseCategories];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-5 md:px-10 lg:px-8 lg:py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="block text-label-caps tracking-widest text-on-surface-variant uppercase">
            Expense Tracker
          </span>
          <h1 className="font-headline text-headline-md tracking-tight text-primary sm:text-headline-lg">
            Expenses
          </h1>
        </div>
        <Link
          href="/expenses/new"
          className="hidden items-center gap-2 self-start rounded-full bg-primary px-5 py-2.5 text-body-sm font-medium text-on-primary shadow-sm transition-colors hover:bg-primary-container sm:inline-flex sm:self-auto"
        >
          <Plus className="size-[18px]" aria-hidden="true" />
          Add Expense
        </Link>
      </div>

      <section
        aria-label="Total spent"
        className="relative overflow-hidden rounded-[2rem] bg-surface-container-low p-6 sm:p-8"
      >
        <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-secondary-fixed/40 blur-3xl" />
        <span className="relative inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3 py-1 text-label-caps tracking-wider text-on-surface-variant uppercase">
          <span className="size-1.5 rounded-full bg-secondary" />
          Total Spent
        </span>
        <p className="relative mt-3 font-headline text-[40px] leading-none tracking-tight text-primary sm:text-display-lg">
          {formatINR(totalInvestedPaise)}
        </p>
        <p className="relative mt-3 flex items-center gap-1.5 text-body-sm text-on-surface-variant">
          <BadgeCheck className="size-4 shrink-0 text-secondary" aria-hidden="true" />
          {expenseCount} expense records, including material purchases
        </p>
      </section>

      <ExpensesView
        expenses={sampleExpenses}
        categories={categories}
        familyMembers={sampleProject.familyMembers}
      />

      <Link
        href="/expenses/new"
        aria-label="Add Expense"
        className="fixed right-4 bottom-20 z-40 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3.5 text-body-sm font-medium text-on-primary shadow-lg sm:hidden"
      >
        <Plus className="size-5" aria-hidden="true" />
        Add Expense
      </Link>
    </div>
  );
}
