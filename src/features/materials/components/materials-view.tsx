"use client";

import { useState } from "react";
import { PackageSearch, Search, X } from "lucide-react";
import { MaterialCard } from "@/features/materials/components/material-card";
import { filterMaterials, sortBySpend } from "@/features/materials/lib/materials";
import type { MaterialOverviewItem } from "@/features/materials/types";

/** Search box + one card per material, highest spend first (client: holds the search). */
export function MaterialsView({ materials }: { materials: MaterialOverviewItem[] }) {
  const [search, setSearch] = useState("");
  const shown = filterMaterials(sortBySpend(materials), search);

  return (
    <section aria-labelledby="materials-list-heading" className="space-y-4">
      <h2 id="materials-list-heading" className="sr-only">
        Materials
      </h2>
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-outline"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search materials"
          aria-label="Search materials"
          className="h-12 w-full rounded-full bg-surface-container-lowest pr-12 pl-12 text-base text-on-surface shadow-sm placeholder:text-outline focus:ring-2 focus:ring-primary/20 focus:outline-none sm:text-body-md [&::-webkit-search-cancel-button]:hidden"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear search"
            className="absolute top-1/2 right-1.5 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "material" : "materials"} shown
      </p>

      {shown.length > 0 ? (
        <ul className="space-y-3">
          {shown.map((m) => (
            <MaterialCard key={`${m.name}|${m.unit}`} material={m} />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-[1.5rem] bg-surface-container-low px-6 py-10 text-center">
          <PackageSearch className="size-8 text-outline" aria-hidden="true" />
          <p className="text-title-md font-medium text-on-surface">
            {materials.length === 0 ? "No material purchases yet" : "No material matches your search"}
          </p>
          <p className="text-body-sm text-on-surface-variant">
            {materials.length === 0
              ? "Tap Add Purchase when you buy cement, bricks or any other material."
              : "Check the spelling, or clear the search to see every material."}
          </p>
        </div>
      )}

      {materials.length > 0 && (
        <p className="pt-1 text-center text-label-caps tracking-wider text-on-surface-variant uppercase">
          Tap a material to see its full purchase history
        </p>
      )}
    </section>
  );
}
