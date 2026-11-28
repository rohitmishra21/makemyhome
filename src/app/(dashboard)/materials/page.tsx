import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { MaterialsSummary } from "@/features/materials/components/materials-summary";
import { MaterialsView } from "@/features/materials/components/materials-view";
import { RecentPurchases } from "@/features/materials/components/recent-purchases";
import { sampleMaterials } from "@/features/materials/data/sample-materials";
import { sampleExpenses } from "@/features/expenses/data/sample-expenses";

export const metadata: Metadata = {
  title: "Materials",
};

/** How many latest purchases the side list shows. */
const RECENT_COUNT = 5;

/**
 * Materials overview (PRD §6 B "Material Overview", User Guide: See your material totals).
 * Design source: Stitch "Materials | MakeMyHome". Sample data until GET /api/materials and
 * GET /api/expenses?type=material.
 */
export default function MaterialsPage() {
  const recent = sampleExpenses.filter((e) => e.type === "material").slice(0, RECENT_COUNT);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-5 md:px-10 lg:px-8 lg:py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="block text-label-caps tracking-widest text-on-surface-variant uppercase">
            Material Purchases
          </span>
          <h1 className="font-headline text-headline-md tracking-tight text-primary sm:text-headline-lg">
            Materials
          </h1>
          <p className="mt-1 max-w-prose text-body-md text-on-surface-variant">
            Each material with the total quantity bought, the total amount spent and the number of
            purchases.
          </p>
        </div>
        <Link
          href="/materials/new"
          className="hidden shrink-0 items-center gap-2 self-start rounded-full bg-primary px-5 py-2.5 text-body-sm font-medium text-on-primary shadow-sm transition-colors hover:bg-primary-container sm:inline-flex sm:self-auto"
        >
          <Plus className="size-[18px]" aria-hidden="true" />
          Add Purchase
        </Link>
      </div>

      <MaterialsSummary materials={sampleMaterials} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
        <div className="lg:col-span-2">
          <MaterialsView materials={sampleMaterials} />
        </div>
        <div className="lg:sticky lg:top-24">
          <RecentPurchases purchases={recent} />
        </div>
      </div>

      <Link
        href="/materials/new"
        aria-label="Add Purchase"
        className="fixed right-4 bottom-20 z-40 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3.5 text-body-sm font-medium text-on-primary shadow-lg sm:hidden"
      >
        <Plus className="size-5" aria-hidden="true" />
        Add Purchase
      </Link>
    </div>
  );
}
