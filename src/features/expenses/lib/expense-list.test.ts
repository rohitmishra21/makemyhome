import {
  addDays,
  filterExpenses,
  groupByDate,
  hasActiveFilters,
  rangeToDates,
  relativeDayLabel,
} from "@/features/expenses/lib/expense-list";
import { sampleExpenses } from "@/features/expenses/data/sample-expenses";
import { EMPTY_FILTERS } from "@/features/expenses/types";

const today = "2026-11-18";

describe("date ranges", () => {
  it("turns presets into inclusive from/to dates", () => {
    expect(rangeToDates("this_month", today)).toEqual({ from: "2026-11-01", to: "2026-11-18" });
    expect(rangeToDates("last_month", today)).toEqual({ from: "2026-10-01", to: "2026-10-31" });
    expect(rangeToDates("last_30_days", today)).toEqual({ from: "2026-10-20", to: "2026-11-18" });
    expect(rangeToDates("all", today)).toEqual({});
  });

  it("handles month and year boundaries", () => {
    expect(rangeToDates("last_month", "2026-01-15")).toEqual({ from: "2025-12-01", to: "2025-12-31" });
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("labels today and yesterday", () => {
    expect(relativeDayLabel("2026-11-18", today)).toBe("Today");
    expect(relativeDayLabel("2026-11-17", today)).toBe("Yesterday");
    expect(relativeDayLabel("2026-11-16", today)).toBeNull();
    expect(relativeDayLabel("2026-11-18", null)).toBeNull();
  });
});

describe("filterExpenses", () => {
  const run = (f: Partial<typeof EMPTY_FILTERS>) =>
    filterExpenses(sampleExpenses, { ...EMPTY_FILTERS, ...f }, today).map((e) => e.id);

  it("filters by type, category and payer", () => {
    expect(run({ type: "material" })).toEqual(["e14", "e11", "e10", "e9", "e6", "e3"]);
    expect(run({ category: "Electrical" })).toEqual(["e12", "e7"]);
    expect(run({ paidBy: "fm-3" })).toEqual(["e7", "e3"]);
  });

  it("searches title and description, ignoring case", () => {
    expect(run({ search: "GATE" })).toEqual(["e15"]);
    expect(run({ search: "sub-registrar" })).toEqual(["e8"]);
  });

  it("filters by date range", () => {
    expect(run({ range: "last_month" })).toEqual(["e7", "e6", "e5", "e4"]);
  });

  it("ignores the date range until today's date is known", () => {
    expect(filterExpenses(sampleExpenses, { ...EMPTY_FILTERS, range: "this_month" }, null)).toHaveLength(
      sampleExpenses.length,
    );
  });

  it("knows when any filter is active", () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, search: "  " })).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, category: "Registry" })).toBe(true);
  });
});

describe("groupByDate", () => {
  it("groups newest-first expenses by day with a day total", () => {
    const groups = groupByDate(sampleExpenses.slice(0, 4));
    expect(groups).toHaveLength(2);
    expect(groups[0]).toMatchObject({ date: "2026-11-18", totalPaise: 2950000 });
    expect(groups[1]).toMatchObject({ date: "2026-11-17", totalPaise: 3350000 });
  });
});
