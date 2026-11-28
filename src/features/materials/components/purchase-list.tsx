"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy } from "lucide-react";
import { formatDisplayDate } from "@/lib/dates";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";
import { formatQuantity } from "@/features/expenses/lib/expense-icon";
import { brandLabel, unitRatePaise } from "@/features/materials/lib/material-history";
import { perUnitLabel } from "@/features/materials/lib/materials";
import type { MaterialPurchase } from "@/features/materials/types";

/** API Design §1.3 default page size. */
export const PAGE_SIZE = 20;

/** Tablets: rate under the quantity, icon-only Repeat. Wide screens (xl): Rate column, labelled Repeat. */
const columns =
  "md:grid md:grid-cols-[6rem_minmax(0,1fr)_8rem_6.5rem_2.5rem] md:items-center md:gap-4 xl:grid-cols-[7rem_minmax(0,1fr)_7rem_7rem_7rem_6rem]";

/**
 * Every purchase of one material, newest first: date, brand, quantity, rate and amount,
 * each with Repeat. A table on tablets and laptops, stacked rows on phones.
 */
export function PurchaseList({ purchases }: { purchases: MaterialPurchase[] }) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const shown = purchases.slice(0, visible);

  return (
    <section aria-labelledby="purchases-heading" className="rounded-[2rem] bg-surface-container-low p-4 sm:p-6">
      <h2 id="purchases-heading" className="px-1 font-headline text-headline-sm text-primary">
        Purchases
      </h2>

      <div
        aria-hidden="true"
        className={cn(
          "mt-4 hidden rounded-[1rem] bg-surface-container px-4 py-3 text-label-caps tracking-wider text-on-surface-variant uppercase",
          columns,
        )}
      >
        <span>Date</span>
        <span>Brand</span>
        <span>Quantity</span>
        <span className="hidden xl:block">Rate</span>
        <span className="text-right">Amount</span>
        <span className="text-right">
          <span className="md:sr-only xl:not-sr-only">Action</span>
        </span>
      </div>

      <ul className="mt-3 space-y-2 md:mt-1 md:space-y-0 md:divide-y md:divide-surface-container">
        {shown.map((p) => {
          const date = formatDisplayDate(`${p.date}T12:00:00+05:30`);
          return (
            <li
              key={p.id}
              className={cn(
                "grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 rounded-[1.25rem] bg-surface-container-lowest p-4 md:rounded-none md:bg-transparent md:px-4 md:py-3",
                columns,
              )}
            >
              <span className="text-title-md font-medium text-on-surface md:text-body-md md:font-normal">
                <span className="sr-only">Date: </span>
                {date}
              </span>
              <span className="col-start-2 row-start-1 text-right font-headline text-[20px] leading-tight text-primary md:col-start-auto md:row-start-auto md:hidden">
                {formatINR(p.amountPaise)}
              </span>
              <span className="min-w-0">
                <span className="sr-only">Brand: </span>
                <span
                  className={cn(
                    "inline-block max-w-full truncate rounded-full px-2.5 py-0.5 text-body-sm",
                    p.brand ? "bg-secondary-fixed text-on-secondary-fixed" : "bg-surface-container text-on-surface-variant",
                  )}
                >
                  {brandLabel(p.brand)}
                </span>
              </span>
              <span className="text-body-sm text-on-surface-variant md:text-body-md md:text-on-surface">
                <span className="sr-only">Quantity: </span>
                {formatQuantity(p.quantity)} {p.unit}
                <span className="md:block md:text-body-sm md:text-on-surface-variant xl:hidden">
                  <span className="md:hidden"> · </span>
                  {formatINR(unitRatePaise(p.amountPaise, p.quantity))} per {perUnitLabel(p.unit)}
                </span>
              </span>
              <span className="hidden text-body-md text-on-surface-variant xl:block">
                <span className="sr-only">Rate: </span>
                {formatINR(unitRatePaise(p.amountPaise, p.quantity))} / {perUnitLabel(p.unit)}
              </span>
              <span className="hidden text-right font-headline text-[18px] text-primary md:block">
                <span className="sr-only">Amount: </span>
                {formatINR(p.amountPaise)}
              </span>
              <span className="col-start-2 row-span-2 row-start-2 self-end md:col-start-auto md:row-span-1 md:row-start-auto md:self-auto md:text-right">
                {/* Backend phase: opens Add Material Purchase pre-filled (screen 12). */}
                <Link
                  href={`/materials/new?repeat=${p.id}`}
                  aria-label={`Repeat the ${date} purchase`}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-surface-container px-4 text-body-sm font-medium text-on-surface transition-colors hover:bg-surface-container-high md:w-10 md:px-0 xl:w-auto xl:px-4"
                >
                  <Copy className="size-4" aria-hidden="true" />
                  <span className="md:sr-only xl:not-sr-only">Repeat</span>
                </Link>
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex flex-col items-center gap-3 px-1 sm:flex-row sm:justify-between">
        <p className="text-body-sm text-on-surface-variant">
          Showing <span className="font-medium text-on-surface">{shown.length}</span> of{" "}
          {purchases.length} {purchases.length === 1 ? "purchase" : "purchases"}
        </p>
        {visible < purchases.length && (
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="h-11 rounded-full bg-surface-container-lowest px-6 text-body-sm font-medium text-on-surface shadow-sm hover:bg-surface-container"
          >
            Load more
          </button>
        )}
      </div>
    </section>
  );
}
