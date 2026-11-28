import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatINR } from "@/lib/money";
import { percentOf } from "@/lib/progress";
import type { DashboardData } from "@/features/dashboard/types";
import { DashboardCard, Eyebrow } from "@/features/dashboard/components/ui";

/**
 * Budget (User Guide: Dashboard) — for each category with a budget: spent, budget and
 * remaining. Categories without a budget show the amount spent only.
 */
export function BudgetCard({ finance }: { finance: DashboardData["finance"] }) {
  const budgeted = finance.categories.filter((c) => c.budgetPaise !== null);
  const unbudgeted = finance.categories.filter((c) => c.budgetPaise === null && c.spentPaise > 0);

  return (
    <DashboardCard aria-labelledby="budget-heading" className="flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-start justify-between gap-3 pb-3">
          <div>
            <Eyebrow>Spending by Category</Eyebrow>
            <h2 id="budget-heading" className="font-headline text-headline-sm text-primary">
              Budget
            </h2>
          </div>
          {finance.totalRemainingPaise !== null && (
            <div className="text-right">
              <p className="text-title-md text-primary">{formatINR(finance.totalRemainingPaise)}</p>
              <span className="text-label-caps text-on-surface-variant uppercase">Total remaining</span>
            </div>
          )}
        </div>

        {budgeted.length === 0 ? (
          <p className="rounded-[0.75rem] bg-surface p-4 text-body-sm text-on-surface-variant">
            No budget set yet. A budget is optional — add one for any category in Project
            Settings.
          </p>
        ) : (
          <ul className="space-y-3">
            {budgeted.map((c) => {
              const used = percentOf(c.spentPaise, c.budgetPaise!);
              const over = c.spentPaise > c.budgetPaise!;
              return (
                <li key={c.category} className="space-y-2 rounded-[0.75rem] bg-surface p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-title-md font-medium text-primary">{c.category}</span>
                    <span className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-xs ${
                          over ? "bg-error-container text-on-error-container" : "bg-primary-fixed text-on-primary-fixed"
                        }`}
                      >
                        {used}%
                      </span>
                      <span className="text-body-sm font-semibold text-on-surface">
                        {formatINR(c.spentPaise)}
                      </span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container">
                    <div
                      className={`h-full rounded-full ${over ? "bg-error" : "bg-primary"}`}
                      style={{ width: `${Math.min(used, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between pt-0.5 text-xs text-on-surface-variant">
                    <span>Budget: {formatINR(c.budgetPaise!)}</span>
                    <span className={over ? "font-medium text-error" : "font-medium text-secondary"}>
                      {over
                        ? `Over by ${formatINR(c.spentPaise - c.budgetPaise!)}`
                        : `Remaining: ${formatINR(c.remainingPaise ?? 0)}`}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {unbudgeted.length > 0 && (
          <div className="mt-3 rounded-[0.75rem] bg-surface p-3.5">
            <span className="text-label-caps text-on-surface-variant uppercase">Spent without a budget</span>
            <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-body-sm text-on-surface">
              {unbudgeted.map((c) => (
                <li key={c.category}>
                  {c.category} <span className="font-semibold">{formatINR(c.spentPaise)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <p className="text-body-sm text-on-surface-variant">Budgets are optional, per category.</p>
        <Link
          href="/settings"
          className="inline-flex shrink-0 items-center gap-1 text-label-caps tracking-wider text-primary uppercase hover:text-primary-container"
        >
          Set budgets
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </DashboardCard>
  );
}
