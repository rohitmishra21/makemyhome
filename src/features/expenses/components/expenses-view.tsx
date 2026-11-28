"use client";

import { useMemo, useState } from "react";
import { Receipt } from "lucide-react";
import { formatDisplayDate } from "@/lib/dates";
import { formatINR } from "@/lib/money";
import { useToday } from "@/lib/use-today";
import {
  filterExpenses,
  groupByDate,
  relativeDayLabel,
} from "@/features/expenses/lib/expense-list";
import { EMPTY_FILTERS, type ExpenseFilters, type ExpenseListItem } from "@/features/expenses/types";
import { ExpenseFiltersBar } from "@/features/expenses/components/expense-filters";
import { ExpenseRow } from "@/features/expenses/components/expense-row";
import type { FamilyMember } from "@/features/project/data/sample-project";

/** API Design §1.3: default page size 20. Kept at 10 here so "Load more" is visible with sample data. */
const PAGE_SIZE = 10;

/** Filters + day-grouped list + "Load more" (client: holds the filter state). */
export function ExpensesView({
  expenses,
  categories,
  familyMembers,
}: {
  expenses: ExpenseListItem[];
  categories: string[];
  familyMembers: FamilyMember[];
}) {
  const today = useToday();
  const [filters, setFilters] = useState<ExpenseFilters>(EMPTY_FILTERS);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const relationOf = useMemo(() => {
    const map = new Map(familyMembers.map((m) => [m.id, m.relation]));
    return (id: string) => map.get(id);
  }, [familyMembers]);

  const filtered = filterExpenses(expenses, filters, today);
  const groups = groupByDate(filtered.slice(0, visible));

  const changeFilters = (next: ExpenseFilters) => {
    setFilters(next);
    setVisible(PAGE_SIZE);
  };

  return (
    <>
      <div className="sticky top-16 z-30 -mx-5 bg-surface/95 px-5 py-3 backdrop-blur-md md:-mx-10 md:px-10 lg:top-20 lg:-mx-8 lg:px-8">
        <ExpenseFiltersBar
          filters={filters}
          onChange={changeFilters}
          categories={categories}
          familyMembers={familyMembers}
        />
      </div>

      <p className="sr-only" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "expense" : "expenses"} shown
      </p>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-[1.5rem] bg-surface-container-low px-6 py-12 text-center">
          <Receipt className="size-8 text-outline" aria-hidden="true" />
          <p className="text-title-md text-primary">No expenses match these filters</p>
          <button
            type="button"
            onClick={() => changeFilters(EMPTY_FILTERS)}
            className="rounded-full bg-surface-container-high px-4 py-2 text-body-sm text-primary hover:bg-surface-container-highest"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {groups.map((group) => {
            const relative = relativeDayLabel(group.date, today);
            const date = formatDisplayDate(group.date);
            return (
              <section key={group.date} aria-label={relative ? `${relative}, ${date}` : date}>
                <div className="mb-3 flex items-baseline justify-between gap-3 px-1">
                  <h2 className="flex items-center gap-2 font-headline text-headline-sm text-primary">
                    <span className="size-2 rounded-full bg-secondary" aria-hidden="true" />
                    {relative ? `${relative} — ${date}` : date}
                  </h2>
                  <p className="shrink-0 text-body-sm text-on-surface-variant">
                    Day total: <span className="font-semibold text-primary">{formatINR(group.totalPaise)}</span>
                  </p>
                </div>
                <ul className="rounded-[1.5rem] bg-surface-container-lowest p-1.5 shadow-sm sm:p-2">
                  {group.items.map((expense) => (
                    <ExpenseRow key={expense.id} expense={expense} relationOf={relationOf} />
                  ))}
                </ul>
              </section>
            );
          })}

          {filtered.length > visible && (
            <div className="flex justify-center">
              {/* Backend phase: requests the next page (page + 1) from GET /api/expenses. */}
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="rounded-full bg-primary px-6 py-3 text-body-sm font-medium text-on-primary shadow-sm hover:bg-primary-container"
              >
                Load more ({filtered.length - visible} more)
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
