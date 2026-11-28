"use client";

import { ChevronDown, FilterX, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { DATE_RANGE_OPTIONS, hasActiveFilters } from "@/features/expenses/lib/expense-list";
import { EMPTY_FILTERS, type ExpenseFilters } from "@/features/expenses/types";
import type { FamilyMember } from "@/features/project/data/sample-project";

const TYPES: Array<{ value: ExpenseFilters["type"]; label: string }> = [
  { value: "all", label: "All" },
  { value: "quick", label: "Quick expense" },
  { value: "material", label: "Material purchase" },
];

function Select({
  label,
  value,
  onChange,
  children,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("relative block min-w-0", className)}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full appearance-none truncate rounded-full bg-surface-container-lowest py-2 pr-8 pl-4 text-base text-on-surface shadow-sm sm:text-body-sm focus:ring-2 focus:ring-primary/20 focus:outline-none"
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-outline"
        aria-hidden="true"
      />
    </label>
  );
}

/** Search + type chips + category / payer / date filters (API Design §8 list filters). */
export function ExpenseFiltersBar({
  filters,
  onChange,
  categories,
  familyMembers,
}: {
  filters: ExpenseFilters;
  onChange: (filters: ExpenseFilters) => void;
  categories: string[];
  familyMembers: FamilyMember[];
}) {
  const set = <K extends keyof ExpenseFilters>(key: K, value: ExpenseFilters[K]) =>
    onChange({ ...filters, [key]: value });

  return (
    <div className="space-y-3">
      <label className="relative block">
        <span className="sr-only">Search expenses</span>
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-outline"
          aria-hidden="true"
        />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => set("search", e.target.value)}
          placeholder="Search by title or description"
          className="h-11 w-full rounded-full bg-surface-container-lowest pr-4 pl-11 text-base text-on-surface shadow-sm placeholder:text-outline focus:ring-2 focus:ring-primary/20 focus:outline-none sm:text-body-sm"
        />
      </label>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div
          role="radiogroup"
          aria-label="Type"
          className="flex rounded-full bg-surface-container p-1 lg:shrink-0"
        >
          {TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              role="radio"
              aria-checked={filters.type === t.value}
              onClick={() => set("type", t.value)}
              className={cn(
                "flex-1 rounded-full px-3 py-1.5 text-body-sm whitespace-nowrap transition-colors lg:flex-none",
                filters.type === t.value
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface-variant hover:text-primary",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Phones: two per row with 16px text (no iOS zoom), date range full width. */}
        <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3">
          <Select label="Category" value={filters.category} onChange={(v) => set("category", v)}>
            <option value="">Category</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Select label="Payment made by" value={filters.paidBy} onChange={(v) => set("paidBy", v)}>
            <option value="">Paid by</option>
            {familyMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name.split(" ")[0]} ({m.relation})
              </option>
            ))}
          </Select>
          <Select
            label="Date range"
            className="col-span-2 sm:col-span-1"
            value={filters.range}
            onChange={(v) => set("range", v as ExpenseFilters["range"])}
          >
            {DATE_RANGE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>

        {hasActiveFilters(filters) && (
          <button
            type="button"
            onClick={() => onChange(EMPTY_FILTERS)}
            className="inline-flex items-center justify-center gap-1.5 self-start rounded-full px-3 py-2 text-body-sm text-secondary hover:bg-surface-container lg:self-auto"
          >
            <FilterX className="size-4" aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
