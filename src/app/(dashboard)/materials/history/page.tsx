import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import { HistorySummary } from "@/features/materials/components/history-summary";
import { PurchaseList } from "@/features/materials/components/purchase-list";
import { getSampleMaterialHistory } from "@/features/materials/data/sample-material-history";

export const metadata: Metadata = {
  title: "Material purchase history",
};

type SearchParams = Promise<{ name?: string | string[] }>;

/**
 * Material Purchase History — /materials/history?name=Cement (PRD §6 B, User Guide: See your
 * material totals). Design source: Stitch "Cement Purchase History | MakeMyHome".
 * Sample data until GET /api/materials/history. Search params are read inside <Suspense>.
 */
export default function MaterialHistoryPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-5 md:px-10 lg:px-8 lg:py-8">
      <Link
        href="/materials"
        className="inline-flex h-10 items-center gap-2 self-start rounded-full pr-3 text-label-caps tracking-widest text-on-surface-variant uppercase hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Materials
      </Link>
      <Suspense fallback={<HistorySkeleton />}>
        <History searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function History({ searchParams }: { searchParams: SearchParams }) {
  const { name } = await searchParams;
  const material = Array.isArray(name) ? name[0] : name;
  const history = material ? getSampleMaterialHistory(material) : null;
  if (!history) notFound();

  return (
    <>
      <div className="-mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <h1 className="font-headline text-headline-md tracking-tight text-primary sm:text-headline-lg">
            {history.name} <span className="text-on-surface-variant">— Purchase History</span>
          </h1>
          <p className="mt-1 max-w-prose text-body-md text-on-surface-variant">
            Every purchase with date, brand, quantity and amount, plus totals by brand.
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

      <HistorySummary history={history} />
      <PurchaseList purchases={history.purchases} />

      <Link
        href="/materials/new"
        aria-label="Add Purchase"
        className="fixed right-4 bottom-20 z-40 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3.5 text-body-sm font-medium text-on-primary shadow-lg sm:hidden"
      >
        <Plus className="size-5" aria-hidden="true" />
        Add Purchase
      </Link>
    </>
  );
}

function HistorySkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading purchase history">
      <div className="h-10 w-2/3 rounded-full bg-surface-container" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="h-28 rounded-[1.5rem] bg-surface-container-low" />
        <div className="h-28 rounded-[1.5rem] bg-surface-container-low" />
        <div className="col-span-2 h-28 rounded-[1.5rem] bg-surface-container-low sm:col-span-1" />
      </div>
      <div className="h-56 rounded-[2rem] bg-surface-container-low" />
    </div>
  );
}
