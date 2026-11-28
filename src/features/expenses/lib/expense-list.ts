import type {
  DateRangePreset,
  ExpenseFilters,
  ExpenseListItem,
} from "@/features/expenses/types";

export const DATE_RANGE_OPTIONS: Array<{ value: DateRangePreset; label: string }> = [
  { value: "all", label: "Any date" },
  { value: "this_month", label: "This month" },
  { value: "last_month", label: "Last month" },
  { value: "last_30_days", label: "Last 30 days" },
];

function toIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function parse(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1, d!));
}

/** Shift a YYYY-MM-DD date by whole days. */
export function addDays(date: string, days: number): string {
  const d = parse(date);
  d.setUTCDate(d.getUTCDate() + days);
  return toIso(d);
}

/** Turn a preset into the API's inclusive `from` / `to` dates. */
export function rangeToDates(range: DateRangePreset, today: string): { from?: string; to?: string } {
  const t = parse(today);
  const y = t.getUTCFullYear();
  const m = t.getUTCMonth();
  switch (range) {
    case "this_month":
      return { from: toIso(new Date(Date.UTC(y, m, 1))), to: today };
    case "last_month":
      return { from: toIso(new Date(Date.UTC(y, m - 1, 1))), to: toIso(new Date(Date.UTC(y, m, 0))) };
    case "last_30_days":
      return { from: addDays(today, -29), to: today };
    default:
      return {};
  }
}

/**
 * Client-side version of the API filters, used with sample data in the UI phase.
 * In the backend phase the same filter object becomes the GET /api/expenses query.
 */
export function filterExpenses(
  items: ExpenseListItem[],
  filters: ExpenseFilters,
  today: string | null,
): ExpenseListItem[] {
  const search = filters.search.trim().toLowerCase();
  const { from, to } = today ? rangeToDates(filters.range, today) : {};

  return items.filter((e) => {
    if (filters.type !== "all" && e.type !== filters.type) return false;
    if (filters.category && e.category !== filters.category) return false;
    if (filters.paidBy && e.paidBy.id !== filters.paidBy) return false;
    if (from && e.date < from) return false;
    if (to && e.date > to) return false;
    if (search) {
      const haystack = `${e.title} ${e.description ?? ""}`.toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });
}

export function hasActiveFilters(filters: ExpenseFilters): boolean {
  return (
    filters.type !== "all" ||
    !!filters.category ||
    !!filters.paidBy ||
    filters.range !== "all" ||
    !!filters.search.trim()
  );
}

export type ExpenseDayGroup = { date: string; items: ExpenseListItem[]; totalPaise: number };

/** Group (already newest-first) expenses by date, with a total per day. */
export function groupByDate(items: ExpenseListItem[]): ExpenseDayGroup[] {
  const groups: ExpenseDayGroup[] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.date === item.date) {
      last.items.push(item);
      last.totalPaise += item.amountPaise;
    } else {
      groups.push({ date: item.date, items: [item], totalPaise: item.amountPaise });
    }
  }
  return groups;
}

/** "Today", "Yesterday" or null (caller shows the plain date). */
export function relativeDayLabel(date: string, today: string | null): string | null {
  if (!today) return null;
  if (date === today) return "Today";
  if (date === addDays(today, -1)) return "Yesterday";
  return null;
}
